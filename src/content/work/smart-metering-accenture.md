---
title: Smart metering at Accenture
summary: Event-driven microservices for a UK smart-metering program with 10M+ connected devices.
order: 4
employer: Accenture
role: Application Developer
period: June 2021 to March 2023
stack: [C#, Azure Functions, Azure Service Bus, Angular, MongoDB, Azure Blob Storage, Application Insights]
figures:
  - value: 10M+
    label: connected devices in the program
  - value: 30%
    label: lower mean incident response time
---

## Problem

A national smart-metering program in the UK needed telemetry from 10M+ connected devices ingested and processed. The data had to be protected in transit, and the services had to stay compatible across several engineering teams.

## Approach

I built event-driven C# microservices on Azure Functions and Azure Service Bus to ingest and process meter telemetry.

I implemented end-to-end payload encryption between the services that produce telemetry and the services that consume it.

I aligned REST and asynchronous message schemas across teams, which kept integration backward compatible.

I delivered Angular features backed by MongoDB and Azure Blob Storage, from API contract to UI deployment.

I configured Application Insights distributed telemetry and automated alerting.

## Outcome

The services ingest and process telemetry across 10M+ devices.

Mean incident response time fell by 30%.
