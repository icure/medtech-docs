---
slug: /
sidebar_position: 1
title: Introduction
description: The Freehealth Connector (FHC) is an open-source REST/JSON connector to the Belgian eHealth platform and MyCareNet.
---

# Freehealth Connector (FHC)

The [Freehealth Connector](https://icure.com/en/products/cardinal-free-health-connector/) (FHC) is our open-source
connector to the Belgian eHealth platform and MyCareNet. Your software calls a simple REST/JSON API, and the FHC
builds, signs, encrypts and sends the SOAP, KMEHR and FHIR messages for you, then returns the decoded responses.

It covers, among others:

- **Prescriptions**: Recip-e.
- **Insurance and billing**: insurability, eFact, eAttest, Chapter IV and eAgreement through MyCareNet.
- **Data exchange**: eHealthBox, hubs, Vaccinnet, patient consent and therapeutic links.

The FHC is independent of the Cardinal SDK: it does not read or write your Cardinal data, and you can use it from any
language that speaks HTTP. A typical Belgian application uses the Cardinal SDK to store its medical data and calls the
FHC whenever it has to exchange something with eHealth or MyCareNet.

Repositories and documentation:

- [Freehealth Connector](https://github.com/icure/freehealth-connector): the server (AGPL-3.0).
- [fhc-api](https://github.com/icure/fhc-api): the TypeScript client, published on npm as
  [`@icure/be-fhc-api`](https://www.npmjs.com/package/@icure/be-fhc-api).
- [Documentation](https://github.com/icure/freehealth-connector/blob/HEAD/docs/README.md): installation guide and API
  reference.

## How it works

The FHC is a multi-user middleware. It embeds a trimmed fork of the official eHealth Java connector and exposes one
REST controller per eHealth or MyCareNet service.

```mermaid
flowchart LR
  A[Your application] -- JSON over HTTP --> B[Freehealth Connector]
  B -- SOAP / WS-Security --> C[eHealth platform]
  B -- SOAP / WS-Security --> D[MyCareNet]
```

The FHC does not store eHealth certificates. Each caller uploads its own keystore, which the FHC keeps in memory only,
and then identifies itself on every request with three headers. Keystores, SAML tokens and encryption keys are never
written to disk.

## Supported services

| Domain | Base path | eHealth / MyCareNet service |
|---|---|---|
| Security token service | `/sts` | eHealth STS (SAML tokens) and keystore management |
| Addressbook | `/ab` | eHealth addressbook of professionals and organisations |
| National registry | `/consultrn`, `/rnconsult` | Person search and SSIN history |
| Insurability | `/genins` | MyCareNet general insurability (GenIns) |
| Member data | `/mda` | MyCareNet Member Data (asynchronous insurability) |
| Tarification | `/tarif` | MyCareNet tarification consultation |
| eFact | `/efact` | MyCareNet third-party-payer invoicing |
| Medical houses | `/mhm` | MyCareNet medical house membership |
| Mediprima | `/mediprima`, `/mediprimaUma` | CPAS/OCMW coverage, including urgent medical aid |
| GMD | `/gmd` | Global Medical File (DMG) consultation, notification and registration |
| eAttest | `/eattest`, `/eattestv2`, `/eattestv3` | Electronic attestations of care |
| Chapter IV | `/chap4` | Chapter IV prior authorisation (reimbursement agreements) |
| eAgreement | `/eagreement` | FHIR-based eAgreement (physiotherapy and others) |
| Recip-e | `/recipe` | Electronic prescriptions |
| eHealthBox | `/ehbox`, `/ehboxV3` | Secure messaging between healthcare actors |
| Vaccinnet | `/vaccinnet` | Vaccination registry |
| RSW FHIR | `/rsw/fhir` | Réseau Santé Wallon FHIR API |
| Hubs | `/hub` | Hub transactions, SUMEHR, medication schemes and access rights |
| Consent | `/consent` | National patient consent |
| Therapeutic links | `/therlink` | National therapeutic link register |

The FHC also exposes utility endpoints: end-to-end encryption (`/crypto`), schematron validation (`/schematron`), the
Data Attribute Service (`/daas`), the pharmacists' association services (`/apb`) and business-continuity status
(`/admin`). The complete list, with every parameter, is in the
[API reference](/fhc/api-reference).

## What you need

- **An eHealth certificate** for each healthcare party or organisation that calls eHealth: a PKCS#12 keystore (`.p12`)
  and its passphrase.
- **The identity of the healthcare party**: SSIN, NIHII number, name and quality (for example `persphysician`). You
  pass them as query parameters of each call.
- **A MyCareNet package licence** for every MyCareNet service (insurability, eFact, eAttest, Chapter IV, eAgreement,
  GMD and others). MyCareNet issues it to the software vendor.
- **A running FHC instance** that targets the eHealth environment you need. An instance talks to either acceptance or
  production, never both. See [Run your own instance](#run-your-own-instance).

## Authenticate

Every session starts with the same two calls:

1. **Upload the keystore.** `POST /sts/keystore` (multipart, PKCS#12) returns a `uuid`: the keystore id. The FHC keeps
   the keystore in memory for 18 hours. You can upload it again at any time.
2. **Obtain a SAML token.** `GET /sts/token?ssin=...` with the keystore id and the passphrase returns a `tokenId`. The
   FHC keeps the token for 12 hours.

```bash
FHC='http://localhost:8090'
SSIN='<your SSIN>'
FHC_PASS_PHRASE='<keystore passphrase>'
KEYSTORE_PATH='/path/to/your/keystore.p12'

KEYSTORE_ID="$(curl -s -X POST "$FHC/sts/keystore" \
  -F "file=@$KEYSTORE_PATH;type=application/x-pkcs12" | jq -r .uuid)"

TOKEN_ID="$(curl -s "$FHC/sts/token?ssin=$SSIN" \
  -H "X-FHC-keystoreId: $KEYSTORE_ID" \
  -H "X-FHC-passPhrase: $FHC_PASS_PHRASE" | jq -r .tokenId)"
```

You then send three headers with every other call:

| Header | Content |
|---|---|
| `X-FHC-keystoreId` | The `uuid` returned by `/sts/keystore` |
| `X-FHC-passPhrase` | The keystore passphrase. The FHC never stores it. |
| `X-FHC-tokenId` | The `tokenId` returned by `/sts/token` |

When a call fails because the keystore or the token has expired, repeat the corresponding step and retry.

:::warning Protect the passphrase

The keystore and its passphrase give access to eHealth in the name of the healthcare party. Call the FHC over HTTPS
only, and do not log the `X-FHC-passPhrase` header.

:::

## Call a service

Once you have a token, call any service with the three headers and the identity of the healthcare party.

Check the insurability of a patient:

```bash
curl -s "$FHC/genins/$PATIENT_SSIN?hcpNihii=$NIHII&hcpSsin=$SSIN&hcpName=$HCP_NAME" \
  -H "X-FHC-keystoreId: $KEYSTORE_ID" \
  -H "X-FHC-passPhrase: $FHC_PASS_PHRASE" \
  -H "X-FHC-tokenId: $TOKEN_ID"
```

Create a prescription on Recip-e:

```bash
curl -s "$FHC/recipe/v4?hcpQuality=persphysician&hcpNihii=$NIHII&hcpSsin=$SSIN&hcpName=$HCP_NAME" \
  -H "Content-Type: application/json" \
  -H "X-FHC-keystoreId: $KEYSTORE_ID" \
  -H "X-FHC-passPhrase: $FHC_PASS_PHRASE" \
  -H "X-FHC-tokenId: $TOKEN_ID" \
  --data-raw '{ "medications": ... }'
```

Every instance serves its own interactive OpenAPI documentation at `/swagger-ui.html`, and the OpenAPI JSON at
`/v3/api-docs`.

## Use the TypeScript client

[`@icure/be-fhc-api`](https://www.npmjs.com/package/@icure/be-fhc-api) is a TypeScript client generated from the FHC
OpenAPI description. It has one class per service (`fhcStsApi`, `fhcGenInsApi`, `fhcRecipeApi`, `fhcEfactApi`,
`fhcEhboxApi` and so on) and one model class per payload.

```bash
yarn add @icure/be-fhc-api
```

Each class takes the URL of the FHC instance and a map of headers to add to every request:

```typescript no-test
import { fhcStsApi, fhcGenInsApi } from '@icure/be-fhc-api'

const host = 'http://localhost:8090'
const sts = new fhcStsApi(host, {})
const genIns = new fhcGenInsApi(host, {})

// 1. Upload the keystore (the content of the .p12 file, as an ArrayBuffer)
const { uuid: keystoreId } = await sts.uploadKeystoreUsingPOST(keystore)

// 2. Obtain a SAML token
const { tokenId } = await sts.requestTokenUsingGET1(passPhrase, hcpSsin, keystoreId)

// 3. Call a service
const insurability = await genIns.getGeneralInsurabilityUsingGET(patientSsin, tokenId, keystoreId, passPhrase, hcpNihii, hcpSsin, hcpName)
```

The method names come from the code generator: the name of the operation followed by the HTTP verb. A failed call
rejects with an `XHR.XHRError`, which carries the HTTP `statusCode` and the error `message`.

## Run your own instance

The FHC is a Spring Boot application that needs JDK 21. To start it from the sources:

```bash
git clone https://github.com/icure/freehealth-connector.git
cd freehealth-connector
./gradlew bootRun
```

The server listens on port 8090. Check that it runs with `curl http://localhost:8090/actuator/health`, which answers
`{"status":"UP"}`.

Three settings matter before you go further:

- **eHealth environment.** An instance targets acceptance by default. To target production, start the JVM with
  `-Dorg.taktik.connector.technical.config.location=/prod/org.taktik.connector.technical.properties`. Run one
  deployment per environment.
- **MyCareNet licence.** Set `mycarenet.license.username` and `mycarenet.license.password` in the
  `org.taktik.connector.technical.properties` file of the environment. Alternatively, attach a licence to an FHC user,
  and let your clients identify that user with HTTP Basic credentials.
- **Writable `/opt/ehealth`.** At startup the FHC extracts the eHealth trust stores it ships with into this folder.

The repository also provides Dockerfiles and a Helm chart for Kubernetes. The
[installation guide](/fhc/installation) describes them,
together with the complete configuration reference.

### Going to production

- **Several replicas.** Keystores and tokens live in an embedded Hazelcast instance. If you run more than one replica,
  make the replicas form a Hazelcast cluster, or use sticky sessions on the load balancer. Otherwise a client that
  uploads its keystore to one replica cannot use it on another.
- **Rate limiting.** An optional filter limits the number of requests per keystore and per group of endpoints. It is
  disabled by default. Enable it with `fhc.ratelimit.enabled=true`. A caller over the limit receives HTTP 429 with a
  `Retry-After` header.
- **CORS.** Every origin is allowed by default. Restrict the origins with `fhc.cors.allowed-origin-patterns` when you
  expose the API publicly.
- **Business continuity.** The FHC polls the eHealth business-continuity status and switches to the fallback endpoints
  when eHealth announces a failover. `/admin/bcp` shows the current state.

## Learn more

- [Documentation index and feature overview](https://github.com/icure/freehealth-connector/blob/HEAD/docs/README.md)
- [Installation guide](/fhc/installation): build,
  configuration, Docker, Helm, clustering and tests.
- API reference, by domain:
  - [Authentication, administration and directories](/fhc/api-reference/authentication-and-utilities)
  - [Tokens derived from a SAML token](/fhc/api-reference/ehealth-tokens)
  - [MyCareNet: insurability, billing and GMD](/fhc/api-reference/mycarenet-insurance-and-billing)
  - [eAttest, Chapter IV and eAgreement](/fhc/api-reference/attestations-and-agreements)
  - [Recip-e, eHealthBox, Vaccinnet and RSW](/fhc/api-reference/prescriptions-and-messaging)
  - [Hubs, patient consent and therapeutic links](/fhc/api-reference/hubs-consent-and-therapeutic-links)
