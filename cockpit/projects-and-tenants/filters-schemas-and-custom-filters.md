---
slug: /filters-schemas-and-custom-filters
sidebar_position: 9
title: Filters Schemas & Custom Filters
---

# Filters Schemas & Custom Filters

A **filters schema** (a *design document schema*) declares which filters your application uses, so that
Cardinal builds only the **database views** those filters need. A project keeps its schemas as numbered
**versions**: you create a draft, commit it, index it on the [tenants](/cockpit/tenant) that need it, then enable it
there. A **custom filter** is a filter you define yourself — a key made of the fields of an entity — that a
schema version can then include alongside the standard ones.

Both live on the project's **Filters schema** page.

:::caution
Filters schemas and custom filters are an **experimental feature available only on nightly**. They may be
unstable, change, or be removed without notice.

**Nightly** is a deployment of the Cardinal backend: the one that carries the features still in progress. The
Cockpits that work with it are [https://cockpit.icure.dev/](https://cockpit.icure.dev/) and
[https://staging.icure.dev/](https://staging.icure.dev/). On the production Cockpit (`cockpit.icure.cloud`)
both tabs of the **Filters schema** page are empty and a tenant has no **Filters schemas** tab.
:::

:::caution
We **do not recommend logging in to your production applications** on the dev and staging Cockpits. Use
**test data** there to learn the new logic, and apply it to production only once these features are
available on [https://cockpit.icure.cloud/](https://cockpit.icure.cloud/).
:::

## Where to find them

Open a project and select **Filters schema** in the header (`/schema/<id>`). The page has two tabs:

| Tab | What it's for |
|-----|---------------|
| **Versions** | the project's schema versions, their indexation on the tenants, and the project's slots |
| **Custom filters** | the custom filters the project defined, per deployment |

What you see of a single tenant depends on the deployment model:

- **Multi-tenant project** — each tenant has its own **Filters schemas** tab (**Tenants → Manage tenant**),
  see [On a tenant](#on-a-tenant).
- **Single-tenant project** — the **Versions** tab shows a **Project scope / Tenant scope** switch;
  **Tenant scope** shows the same table for the project's only tenant.

:::info
Creating, editing, committing, indexing and cleaning up are reserved to administrators with
**Environment Access**. With **Project Access** both tabs are read-only (a **Read-only access** notice says
so); you can still browse the versions and the custom filters. See
[Administrators & Access Levels](/cockpit/administrators-and-access-levels).
:::

## Schema versions

### The life of a version

| Step | Where | What happens |
|------|-------|--------------|
| **Draft** | Filters schema → Versions | the selection can still be edited |
| **Committed** | Filters schema → Versions | the version is locked and becomes available for indexation |
| **Indexed** | per tenant | the views of the version are built on the tenant, in the background |
| **Enabled** | per tenant | the tenant's filters use the indexed views |

<!-- TODO(screenshot): schema/versions — the Versions tab with the "Indexed versions" slots summary and
     the Design document schemas table. -->

### Creating a version

**Create design document schema** (the first time) or **New version** opens the selection. Pick what your
application uses; the schema holds the views these choices need:

| Group | What it lists |
|-------|---------------|
| **Features** | backend features your application relies on, with the views each one queries |
| **Custom filters** | the project's own filters, by deployment and entity — see [Custom filters](#custom-filters) |
| **Filters** | filters by entity, each with the Cardinal SDK methods that produce it |
| **Legacy filters** | legacy endpoints your application still calls, by entity |

One search box covers all four groups (feature, deployment, entity, filter, SDK method, endpoint or view).
Entries tagged **Built-in** are served by system views: they are part of every schema and cannot be
deselected.

**Continue** then asks how to save: **Save as draft** to keep editing later, or **Commit version** to lock
it straight away. A draft is committed later with **Commit** in its row menu; **Edit** is only available on
a draft.

:::caution
A committed version can no longer be edited. To change the selection, create a **New version**.
:::

:::info
Saving a version that uses custom filters takes several steps that depend on each other (saving the custom
filters of the version, setting their deployments, saving the draft, then publishing and committing). If
one fails, a **Version not fully saved** summary lists each step with its status: the steps already done
are kept, and **Resume** runs the failed one again.
:::

### The versions table

Each row shows the **Version**, a summary of its **Schema** (features, custom filters, filters, legacy
filters), its **Status** (**Draft** or **Committed**), its **Deployment**, the **Indexed tenants** and
**Enabled tenants** counts, and the **Total index size**. Expanding a row lists its **Filters by entity**.

- **Deployment** — a version that uses custom filters only works on the deployment shown: its custom
  filters were defined and validated for that deployment. A version without custom filters shows a dash.
- **Total index size** — a daily statistic: changes from the last 24 hours are not included. A tenant's
  own table shows its index size in real time.
- **Inspect schema JSON** / **Download schema JSON** — the raw schema of the version.

### Indexation and slots

**Schedule indexation** on a committed version opens the list of tenants with their state (**Not
indexed**, **Failed: can be run again**, **Already indexed**, **Task in progress**). Indexation is heavy
and runs in the background: index only the tenants that need the version.

A project can have at most **2 schema versions indexed at the same time**, across all its tenants. The
**Indexed versions** summary above the table shows which versions hold a slot:

- a version **takes a slot** when a first tenant indexes it;
- it **frees the slot** once it is cleaned up on **every** tenant that has it;
- a version whose indexation **failed** on a tenant keeps its slot until that tenant is cleaned up or
  indexed again.

When no slot is free, **Schedule indexation** is disabled for the other versions. **Release slot** opens
the tenants that have the version and schedules its **cleanup** — the removal of the design documents the
version built on each tenant:

| Tenant state | What Release slot does |
|--------------|------------------------|
| **Can be cleaned up** | schedules the cleanup |
| **Enabled: can be disabled, then cleaned up** | disables the version on the tenant first, then cleans it up |
| **It's the last enabled version, can't disable** | nothing — the tenant keeps the slot |
| **Task in progress: wait for it to finish** | nothing for now |

:::caution
Disabling or cleaning up a version on a tenant means the filters that rely on it may stop working there
until the version is indexed again. At least one schema version must remain enabled on each tenant.
:::

### On a tenant

A tenant's **Filters schemas** tab (or **Tenant scope** on a single-tenant project) lists the **committed**
versions with their **Indexation** status, **Index size** and **Activation** on that tenant. Expanding a row
shows its **Indexation tasks** per entity.

| Action | When |
|--------|------|
| **Schedule indexation** / **Reschedule indexation** | the version is not indexed on the tenant, or its indexation failed |
| **Enable** | indexation is complete on the tenant |
| **Disable** | another version stays enabled on the tenant |
| **Schedule cleanup** | the version is indexed and disabled on the tenant |

Versions that would need a free project slot before they can be indexed are folded under **Show other
versions**, with a link back to the project's **Filters schema** page to release one.

## Custom filters

A custom filter looks entities up by a **key** made of fields you choose, in an order you choose. It is
defined for one **deployment** — the Cardinal backend your project runs on — because its entities and
fields come from the backend version(s) that deployment runs.

The **Custom filters** tab lists every filter with its **Name**, **Entity**, **Fields** and **Deployment**;
expanding a row shows the fields of its key and the generated view. The filters of a deployment form its
**catalog**: defining a filter does not index anything by itself — it becomes available to your application
once a [schema version](#creating-a-version) selects it and that version is indexed and enabled.

<!-- TODO(screenshot): schema/custom-filters — the Custom filters table with Name / Entity / Fields /
     Deployment columns and the "Add custom filter" button. -->

### Adding a filter

**Add custom filter** asks for:

| Field | Notes |
|-------|-------|
| **Deployment** | the deployment the filter is defined for; changing it clears the entity and the fields |
| **Entity** | the entity the filter searches; changing it clears the fields |
| **Name** | lowercase letters, digits and underscores (e.g. `by_city`), unique per entity; **cannot change** once the filter is added |
| **Fields** | the fields of the key, in order — at least one |
| **Include deleted entities** | also keeps deleted entities in the filter |

**Add field** picks a field of the entity (or of an object or list inside it) and **when the field is
used**:

| When the field is used | Effect |
|------------------------|--------|
| **When it has a value** | only entities where the field is set are in the filter |
| **Also when it is empty** | entities with an empty value are kept too |
| **Only when it equals…** | restricts the filter to entities with that value; the field is then **not part of the key** |
| **On part of the text…** | matches on a part of a text field: normalised words or prefixes, a prefix, a suffix, or the text before/after a character |

Each field of the key has an **Option name** — the name of the value your application passes to the filter
for that field.

### Order and roles

:::info
**Order matters.** The filter matches on the first field, then the second, and so on. It can stop early but
cannot skip a field: with "city, then birth date" you can filter by city alone or by city and date, not by
date alone.
:::

The arrows move a field earlier or later in the key. Built-in fields (**All delegates**, **Explicit
delegates**, **Anonymous delegates**, **Linked entity**) restrict the filter to the entities a data owner
can access; they always come first and cannot be moved.

Roles say what the filter can do with each field:

| Role | Meaning |
|------|---------|
| **Optional** | the filter may leave this field out, and every field after it |
| **Multiple** | the filter accepts several values for this field |
| **Range** | the filter takes a range of values; only one field can be a range, and it must be the last one |
| **Sorted** | results are sorted by this field, and by every field after it |
| **Sort only** | the field only sorts the results: the filter takes no value for it |

Moving a field resets its roles, except **Multiple**, because roles depend on the position of the field.

### Validating and saving

A filter must be **validated** before it can be saved. **Validate** checks it against every backend version
its deployment runs, without saving anything; **Add filter** / **Save** is enabled only once the filter is
valid, and any change to the filter needs a new validation.

### Editing and removing

- **Edit** — change the fields of a filter (its deployment, entity and name are fixed).
- **Remove** — removes the filter from the catalog of its deployment.
- **Delete the catalog of *deployment*** — removes all the custom filters of that deployment at once.
- **Inspect JSON** — the stored definition of the filter.

:::caution
Deleting a catalog cannot be undone.
:::

## Where to go next

- **[Managing Tenants](/cockpit/managing-tenants)** — where a tenant's **Filters schemas** tab lives.
- **[Administrators & Access Levels](/cockpit/administrators-and-access-levels)** — who can change schemas and custom filters.
- **[Project Overview & Configuration](/cockpit/project-overview-and-configuration)** — the rest of the project's settings.
- **[Multitenancy](/cockpit/multitenancy)** — single-tenant vs multi-tenant projects.
