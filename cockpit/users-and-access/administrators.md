---
slug: /administrators
sidebar_position: 3
title: Administrators
---

# Administrators

**Administrators** manage your backend *in Cockpit* — distinct from the [end users](/cockpit/hcp-patient-device) your application
serves. This page is the practical how-to for adding and managing them; for the access-level model
(**Environment Access** vs **Project Access**) see [Administrators & Access Levels](/cockpit/administrators-and-access-levels).

## The Administrators tab

A project's admins are listed in the **Administrators** tab of its **Configuration** page — the second
tab, right after **Project overview**. The table lists each one's **Name**, **Email**, **Phone number**, and
**Account Status**, and the search box above it finds an admin by name, phone number or email address.

:::info
Administrators used to have a page of their own in the header. Links to that page still work: they open
the **Administrators** tab.
:::

<!-- TODO(screenshot): configuration/administrators — the Administrators tab of the Configuration page,
     with the search box, the Add button and the table. -->

## Adding an administrator

**Add** opens a form with **Name**, **Email**, and an optional **Mobile phone** — there's no access-level
picker, because an admin added from a project gets **Project Access scoped to that project**.
Administrators are always added one at a time; the spreadsheet [Bulk Import](/cockpit/bulk-import) flow is
for end users only.

:::info
**Environment-Access administrators aren't created in Cockpit.** Adding admins here only grants **Project
Access**. To get another administrator with full **Environment Access**, contact the iCure team — see
[Administrators & Access Levels](/cockpit/administrators-and-access-levels).
:::

## Managing administrators

From a row you can **Edit** the admin's details, **Activate** / **Disable** the account, manage their
**authentication tokens** (see [Authentication](/cockpit/authentication)), **Inspect** the raw entity, or **Delete** them. You
**can't change an administrator's access level** after creation.

The table lists only **Project administrators** — *"Their permissions apply only to this project,
including managing tenants and users."* Environment-Access administrators don't appear here.

:::danger
**The last Environment-Access administrator is protected.** If you're the only one and try to delete your
own account (from **Manage Account → Danger zone**), Cockpit warns that it would remove the entire
[Environment](/cockpit/environment). Use **Transfer ownership** or contact iCure first — see [Manage Account](/cockpit/manage-account).
:::

## Where to go next

- **[Administrators & Access Levels](/cockpit/administrators-and-access-levels)** — the Environment vs Project Access model in depth.
- **[Manage Account](/cockpit/manage-account)** — your own profile, password, and 2FA.

> **Cardinal SDK reference:** administrators are [`User`](/explanations/data-model/user)s; see **[Define user roles](/how-to/define-user-roles)**.
