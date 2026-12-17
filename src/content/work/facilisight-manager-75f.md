---
title: Facilisight Manager at 75F
summary: A smart-building product that automated HVAC preconditioning and cut HVAC energy use by about 35%.
order: 5
employer: 75F APAC
role: Software Engineer
period: June 2018 to June 2021
stack: [Angular, InfluxDB, Azure Cosmos DB]
figures:
  - value: ~35%
    label: lower HVAC energy consumption
  - value: 1M+
    label: daily sensor readings per 50,000 sq ft
  - value: 60 seconds
    label: dashboard refresh interval
---

## Problem

Facility managers on a commercial smart-building IoT platform needed to resolve comfort and energy anomalies without reading raw sensor logs.

## Approach

I developed Facilisight Manager to automate HVAC preconditioning workflows across client facilities.

I built real-time Angular dashboards that process 1M+ daily sensor readings per 50,000 sq ft at 60-second refresh intervals.

I put high-frequency sensor streams in InfluxDB and device and facility hierarchies in Azure Cosmos DB.

I built backend APIs for live device, zone, and schedule data, with automated alerting and facility-level reporting.

I grew into end-to-end ownership of releases, production reliability, and customer-reported incidents.

## Outcome

HVAC energy consumption fell by about 35%.

Dashboard queries stay responsive at 60-second resolution.
