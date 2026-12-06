---
title: Migrating 25 billion records from Aurora MySQL to DynamoDB cost-effectively
featured: true
date: 2026-12-06 12:00:00
description: S3-backed full load and CDC from Aurora MySQL to DynamoDB at billion-row scale without hammering production.
tags:
  - aws
  - dynamodb
  - aurora
  - migration
categories:
  - System design
---

Migrating billions of records from a relational database to a NoSQL database is not always straightforward. Especially when the source database is a production system, there are several things to consider:

- How can we migrate billions of records without impacting production traffic?
- How can we minimize the migration cost?
- How can we keep the target database synchronized while the initial migration is running?
- How can we avoid paying for billions of individual write operations?

Recently, we worked on migrating around **25 billion records from Amazon Aurora MySQL to Amazon DynamoDB**.

Instead of using AWS DMS to migrate directly from Aurora to DynamoDB, we used an intermediate S3-based approach.

This turned out to be significantly more cost-effective and allowed us to isolate the initial full-load operation from the production database.

The interesting part was that the average item size was only around 70 bytes. At this scale, the difference between individual DynamoDB writes and native bulk import becomes substantial.

## The approach

We divided the migration into two major phases:

1. Initial full load using Amazon S3.
2. Change Data Capture (CDC) from the production database.

The architecture looked something like this:

```text
                  Production  Aurora  MySQL
                  -------------------------
                    |                   |
                    |                   |
              DB Snapshot        Binlog checkpoint
                    |            SHOW MASTER STATUS
                    |                   |
                    v                   |
              Restored DB Instance      |
                    |                   |
                    v                   |
              AWS DMS (Full Load)       |
                    |                   |
                    v                   |
              Amazon S3 (CSV + GZIP)    |
                    |                   |
                    v                   |
              DynamoDB Import           |
                    |                   |
                    v                   v
              DynamoDB Table  <---  AWS DMS CDC
```

The important distinction is that the initial full load and CDC did not use the same database instance.

The restored snapshot instance was used for the full load, while CDC read ongoing changes from the original production database.

Let's go through the individual steps.

## 1. Create a database instance from a production snapshot

The first thing we wanted to avoid was running a full-table scan against the production database.

With 25 billion records, a full load could generate a considerable amount of read I/O and put additional pressure on the database.

Even if the database could handle the additional workload, we didn't want the migration to compete with production traffic for resources.

Instead, we created a snapshot of the production Aurora database and restored it as a separate database instance.

This gave us an isolated copy of production data that could be used for the initial migration.

The advantages were:

- No DMS full-load queries running against the production database.
- No additional full-scan workload competing with production queries.
- Freedom to optimize the migration process without worrying about application traffic.
- Ability to run and restart migration jobs independently.

This was particularly important because the migration involved billions of records and was not something that would finish in a few minutes.

## 2. Capture the binlog checkpoint

Before starting CDC, we needed to identify the MySQL binlog position from which DMS should start reading changes.

For this, we ran the following command against the production database:

```sql
SHOW MASTER STATUS;
```

It returns information such as:

- `File`: Current binary log filename.
- `Position`: Current position within the binary log.

We used this information as the CDC starting checkpoint associated with the snapshot.

This was important because the initial snapshot represented a particular point in time, but production data continued to change while the full-load and import operations were running.

The CDC task needed to start from the correct binlog position to capture those changes.

Without the correct checkpoint, there could be missing changes or inconsistent data between the initial snapshot and the production database.

One important consideration here is that the binlog checkpoint must be aligned with the logical point in time represented by the snapshot. Simply running `SHOW MASTER STATUS` at an unrelated time is not sufficient to guarantee consistency.

## 3. Full load from Aurora to S3 using AWS DMS

Once the restored database instance was available, we configured AWS Database Migration Service (DMS) with:

- Source: Restored Aurora MySQL instance.
- Target: Amazon S3.
- Migration type: Full load.
- Output format: CSV.
- Compression: GZIP.
- Replication instance: `dms.c6i.2xlarge`.

DMS extracted the records and wrote them to S3 as compressed CSV files.

The full-load operation completed in approximately one day.

The important decision here was using S3 as an intermediate storage layer instead of writing directly to DynamoDB.

Why?

Because S3 is a relatively inexpensive storage service, and it allows us to separate data extraction from data ingestion.

We could complete the expensive database extraction operation independently and then use DynamoDB's native import functionality to load the data.

Using GZIP also significantly reduced the amount of data stored in S3.

The export stayed in S3 only long enough to run the DynamoDB import and basic checks—we did **not** keep a long-term copy in the bucket.

## 4. Import data from S3 to DynamoDB

After the full load completed, we used DynamoDB's native **Import from S3** functionality.

This is one of the most important parts of the approach.

DynamoDB supports importing data directly from S3 in CSV, DynamoDB JSON, and Amazon Ion formats. GZIP-compressed CSV is supported as well.

There is no need to build an application that reads every record from S3 and writes it individually to DynamoDB.

The advantages are:

- No need to provision write capacity for the initial import.
- No need to manage workers or parallel write operations.
- No need to build a custom ingestion application.
- AWS manages the bulk import operation.
- Import pricing is based on the uncompressed source data size rather than individual write request units.

For billions of records, avoiding individual write operations can make a substantial difference in cost.

Instead of paying for billions of DynamoDB writes, we pay for the amount of uncompressed data being imported.

This is the main reason we preferred this approach over direct DMS-to-DynamoDB full load.

## 5. Start CDC from the production database

The initial import only represents a snapshot of the database at a particular point in time.

Production data continues to change while the migration is running.

We still need a way to capture those changes and apply them to DynamoDB.

For this, we used AWS DMS Change Data Capture (CDC).

Unlike the full-load task, CDC used the original production Aurora MySQL database as its source.

The CDC replication instance was `dms.c6i.large`.

The CDC task reads changes from the production MySQL binlog and applies them to DynamoDB.

The flow was:

1. Capture the binlog checkpoint using `SHOW MASTER STATUS` in production.
2. Perform the initial full load from the restored snapshot instance.
3. Export the full dataset to S3.
4. Import the data into DynamoDB.
5. Start CDC against the production database using the captured binlog checkpoint.

This allowed us to keep the initial bulk migration and ongoing replication independent.

The restored database was used only for the initial full load, while CDC captured subsequent production changes.

The production database was not subjected to the 25-billion-record full scan. Its role in the migration was limited to providing the binlog changes needed for CDC.

One thing to keep in mind is binlog retention. The required binlog files must remain available until CDC has consumed them. For a migration of this size, it is important to monitor CDC lag and ensure that the binlog retention period is sufficient.

## Why not migrate directly from Aurora to DynamoDB?

AWS DMS supports direct migration from Aurora MySQL to DynamoDB.

It is a perfectly reasonable approach for smaller migrations.

However, when dealing with 25 billion records, the cost of individual writes becomes an important consideration.

Let's compare the two approaches.

### Direct DMS to DynamoDB

```text
Aurora MySQL
     |
     v
   AWS DMS
     |
     | Individual DynamoDB writes
     v
  DynamoDB
```

In this approach, DMS reads records from Aurora and writes them directly to DynamoDB.

The main disadvantages for our use case were:

1. **DynamoDB write costs**

   Every migrated item consumes write request units. With billions of records, the total cost can become substantial.

2. **Write capacity management**

   We need to consider DynamoDB write throughput, throttling, parallelism and the time required to complete the migration.

3. **Long-running ingestion**

   The migration process needs to continuously handle database extraction and target writes together.

4. **Less separation of responsibilities**

   The extraction and ingestion processes are coupled. If we need to repeat the import, we may need to perform the extraction again.

### DMS to S3, followed by DynamoDB Import

```text
Aurora MySQL
    |
    v
AWS DMS
    |
    v
Amazon S3 (CSV + GZIP)
    |
    v
DynamoDB Import
    |
    v
DynamoDB
```

This approach separates the extraction and ingestion processes.

The major advantages are:

1. Native bulk import instead of billions of individual writes.
2. No need to provision write capacity for the initial import.
3. Cheaper bulk ingestion.
4. Short-lived intermediate data in S3 (then removed after import).
5. Independent scaling and execution of each phase.
6. Production database isolated from the initial full-load workload.

For our migration, these advantages made the additional S3 step worthwhile.

## Cost comparison

Let's consider the actual scale of this migration.

The average item size was approximately 70 bytes, with around 25 billion records.

That gives us:

```text
Number of records = 25,000,000,000

Average item size = 70 bytes

Total data size   = 25,000,000,000 * 70
                  = 1,750,000,000,000 bytes
                  = 1.75 TB (decimal)
```

For the cost comparison, we'll use the Frankfurt AWS region (`eu-central-1`).

The prices below are illustrative on-demand estimates in USD, before taxes and discounts.

### 1. DynamoDB ingestion cost

| Parameter | Value |
|---|---:|
| Number of records | 25 billion |
| Average item size | 70 bytes |
| Estimated uncompressed data | 1,750 GB |
| DynamoDB on-demand writes | $0.7625 per million WRUs |
| DynamoDB S3 import | $0.15 per GB (assumption) |

**Direct writes to DynamoDB**

DynamoDB standard writes are billed in 1 KB increments.

Even though each item is only 70 bytes, it still consumes one write request unit.

Therefore:

```text
Total records = 25,000,000,000

Cost per million WRUs = $0.7625

Total cost   = 25,000,000,000 / 1,000,000 * 0.7625
             = $19,062.50
```

**Import from S3**

DynamoDB import pricing is based on the uncompressed size of the source files.

```text
Total data   = 1,750 GB

Import price = $0.15 per GB

Total cost   = 1,750 * 0.15
             = $262.50
```

GZIP reduces the amount of data stored in S3, but does not reduce the uncompressed size used for DynamoDB import billing.

### 2. Amazon S3 cost

DMS writes the full-load export to S3 as GZIP-compressed CSV. We pay for **S3 storage** and **request** charges only while the export remains in the bucket. In our case, objects lived there for **about one week**, then we deleted them—we did not retain an archive copy in S3.

For `eu-central-1`, the figures below use illustrative on-demand **S3 Standard** rates in USD (see [Amazon S3 Pricing](https://aws.amazon.com/s3/pricing/)):

| Parameter | Value |
|---|---:|
| Uncompressed CSV (import billing basis) | ~1,750 GB |
| Assumed GZIP ratio on export | ~4:1 (illustrative) |
| Compressed objects in S3 | ~438 GB |
| S3 Standard storage | $0.0245 per GB-month |
| `PUT` requests (example) | $0.0055 per 1,000 requests |

**Storage (one week, then delete)**

```text
Compressed data in S3 ≈ 1,750 GB / 4 = 437.5 GB

S3 Standard rate      = $0.0245 per GB-month

Storage for 7 days    = 437.5 * 0.0245 * (7 / 30)
                      ≈ $2.50
```

S3 bills storage by GB-month pro-rated to the day; the formula above is illustrative. After import validation, we removed the export prefix so we were not paying for idle multi-terabyte storage afterward.

**Request charges**

DMS creates many objects under the target prefix. Request cost is usually minor next to storage and compute, but it is not zero. As a rough order-of-magnitude example, **one million** `PUT` requests:

```text
1,000,000 / 1,000 * $0.0055 = $5.50
```

In practice, object count depends on DMS file sizing and table layout; use the AWS Pricing Calculator with your expected file count.

**Takeaway:** With a **short retention window** (about a week) and **no secondary copy**, S3 storage for this migration stayed on the order of **a few dollars**—still negligible next to DynamoDB on-demand write cost for the same dataset.

### 3. AWS DMS cost

The migration used two different DMS replication instances.

| Instance | Purpose | Runtime |
|---|---|---:|
| `dms.c6i.2xlarge` | Full load from Aurora to S3 | 24 hours |
| `dms.c6i.large` | CDC from production to DynamoDB | Ongoing |

The full-load replication instance ran for approximately one day.

For CDC, the smaller replication instance continued running after the initial import to capture ongoing production changes.

The cost calculation is:

```text
Full load cost = 24 * hourly price of c6i.2xlarge

CDC cost = CDC running hours * hourly price of c6i.large
```

For reference, using the earlier indicative Frankfurt DMS hourly estimates:

| Instance | Hourly estimate | Runtime | Estimated cost |
|---|---:|---:|---:|
| `dms.c6i.2xlarge` | €0.813731 | 24 hours | €19.53 |
| `dms.c6i.large` | €0.203343 | 24 hours | €4.88 |
| `dms.c6i.large` | €0.203343 | 30 days | €146.41 |

The CDC costs are dependent on how long the replication instance remains running.

AWS DMS also provides allocated storage for replication logs and cached changes. In this migration, the configured storage was 100 GB. This is storage allocation, not instance RAM.

For reference, the compute specifications are:

| Instance | vCPU | RAM |
|---|---:|---:|
| `dms.c6i.2xlarge` | 8 | 16 GiB |
| `dms.c6i.large` | 2 | 4 GiB |

The 100 GB storage allocation should be verified against the instance's included storage allowance before adding any separate storage charge.

### 4. Overall cost comparison

Combining the initial ingestion, one week of S3 retention (no archive copy), and an illustrative 30-day CDC period:

| Component | Estimated cost |
|---|---:|
| DynamoDB S3 import | $262.50 |
| S3 Standard storage (438 GB, 7 days) | ~$2.50 |
| S3 `PUT` requests (order-of-magnitude example) | ~$5 (if ~1M PUTs) |
| DMS full load | €19.53 |
| DMS CDC (30 days) | €146.41 |

The DMS figures are indicative estimates and are shown in EUR, while the DynamoDB figures are in USD. They should not be added directly without converting currencies.

The key comparison is the initial DynamoDB ingestion:

| Approach | Estimated ingestion cost |
|---|---:|
| Direct on-demand writes | $19,062.50 |
| Native S3 import | $262.50 |
| Difference | $18,800 |

That represents approximately **98.6% lower initial ingestion cost** using the S3 import approach.

This comparison focuses on the initial bulk load. A complete comparison should also include DMS instance cost for both migration approaches, Aurora snapshot and restored-instance runtime, CDC duration, and any additional data processing beyond the S3 line items above.

The actual CSV size may also be larger than 1.75 TB because CSV delimiters, quoting, attribute names and other formatting overhead contribute to the uncompressed file size. The actual S3 import size is the correct input for a more precise estimate.

You can verify the pricing using:

- [AWS DMS Pricing](https://aws.amazon.com/dms/pricing/)
- [Amazon DynamoDB Pricing](https://aws.amazon.com/dynamodb/pricing/)
- [Amazon S3 Pricing](https://aws.amazon.com/s3/pricing/)
- [AWS Pricing Calculator](https://calculator.aws/)

## Things to consider

Although this approach worked well for our migration, there are a few important things to consider before implementing it.

### Binlog retention

The MySQL binlog must remain available until CDC has consumed all required changes.

For a migration involving billions of records, the full-load and import phases can take a considerable amount of time.

Make sure the binlog retention period is sufficient. Monitor CDC latency and ensure that the required binlog files are not purged before replication catches up.

### Consistent snapshot and CDC checkpoint

The snapshot and CDC starting position must represent the same logical point in time.

The binlog filename and position returned by `SHOW MASTER STATUS` are useful for establishing the checkpoint, but the timing and coordination with snapshot creation are critical.

If the checkpoint is incorrect, some changes may be missed or applied more than once.

### S3 storage and compression

GZIP significantly reduces the amount of data stored in S3.

However, DynamoDB import pricing is based on the uncompressed source file size.

We kept exports in S3 for **about one week**—enough to import and validate—then **deleted** the objects. We did not keep a long-lived backup in the bucket; if we needed a re-import, we would run another export from the snapshot path instead of relying on stale S3 data.

Still worth planning for:

- S3 request charges during the export.
- Compression ratio (affects stored GB, not DynamoDB import billing).
- Explicit deletion or lifecycle expiry so objects are not left behind by mistake.

### Data validation

A successful import does not necessarily mean the migration is correct.

We recommend validating:

- Record counts.
- Partition keys and sort keys.
- Data types and null values.
- Sample records across different tables and partitions.
- CDC updates, inserts and deletes.

For a migration of this size, validation should be part of the migration plan rather than something done at the end.

## Conclusion

Migrating 25 billion records is not just about choosing the right migration service. It is also about understanding how different AWS services can work together.

Instead of using DMS to write billions of records directly into DynamoDB, we used S3 as an intermediate layer and leveraged DynamoDB's native bulk import functionality.

The final approach was:

1. Create a database instance from a production snapshot.
2. Capture the MySQL binlog checkpoint from production using `SHOW MASTER STATUS`.
3. Use AWS DMS to perform the full load from the restored instance into S3.
4. Import the GZIP-compressed CSV files into DynamoDB using its native import functionality.
5. Start CDC from the original production database using the captured binlog checkpoint.

This provided a cost-effective way to migrate a very large dataset while keeping the initial full-load workload away from the production database.

The estimated initial ingestion cost was around $263 using S3 import, compared with $19,063 for direct on-demand writes under the assumptions above.

Sometimes, adding an intermediate step to an architecture can actually make the overall system simpler, cheaper and more scalable.

The key is knowing when to use the native capabilities of each AWS service instead of making one service do everything.