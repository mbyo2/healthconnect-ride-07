# Smart Zambia / SmartCare / NHIMA — Doc' O Clock integration report
15 Dec 2026. Honest position: **no live connection exists and no public API/sandbox was found** for any of the three. Adapter layer built and gated; outreach drafts ready for CEO approval. Nothing sent.

## What each system is
- **SmartCare Pro** — Ministry of Health national EHR. MoH is owner/custodian, Smart Zambia Institute (SZI) gives government technical support, Infratel hosts. Existing integrations (DISA lab, eLMIS) are partner-led, facility-by-facility. Source: https://www.cidrz.org/2026/11/30/dfz-advances-digital-health-transformation-with-smartcare-pro-rollout-across-60-health-facilities/
- **NHIMA** — National Health Insurance Management Authority (NHI Act No. 2 of 2018). Accreditation is per facility/provider, not per software vendor: Hospital/Hospice ZMW 12,000/yr; Lab/Diagnostic/Pharmacy/Clinic ZMW 6,000/yr; needs business registration, tax clearance, HPCZ licence proof. Claims today via NHIMA's own systems (APACE biometric at accredited facilities; eNHIMA portal for members/employers/agents). A new integrated MIS on openIMIS (ILO/EU) covering enrolment, eligibility, pre-auth, claims + provider portal is in development, piloting with selected providers — future route, not a public API today. Sources: https://www.nhima.co.zm/become-an-accredited-facility/ · https://www.ilo.org/resource/article/zambia-strengthens-access-healthcare-through-digital-innovation
- **Smart Zambia Institute (SZI)** — Office of the President, E-Government Division; technical support for national systems. ZICTA is the ICT regulator (not the health-data route). Data protection registration sits with the Data Protection Commission (Data Protection Act No. 3 of 2021).

## Standards route (the real build target)
- **ZM-Core FHIR IG** — MoH Zambia HL7 FHIR R5 Implementation Guide, v0.3.0 continuous build, "not an authorized publication", active 2026-11-26: http://hapi.moh.gov.zm/fhir/ImplementationGuide/zm-core · https://build.fhir.org/ig/MOH-Zambia/ZM-Core/branches/__default/en/index.html — includes SmartCare + Master Facility List mappings, typed NRC/NUPN identifiers, ICD/LOINC/SNOMED/UCUM. Claim only "aligned to ZM-Core draft", never "integrated".
- Zambia Digital Health Strategy 2022–2026 + 2023 interoperability framework: staged national HIE on FHIR/IHE/REST, governed by MoH ICT Directorate Digital Health TWG with SZI.
- HPCZ Telehealth Guidelines (1st ed, Feb 2026): mandatory for licensed telehealth; covers HL7/FHIR interoperability, EHR/audit, data localisation, system certification, facility telehealth accreditation.

## Contacts (official pages, exact)
- SmartCare resource: `Rescource@SmartCare.moh.gov.zm` [sic, as published], `+260 211 253040 – 5`, Ndeke House, Haile Selassie Avenue, PO Box 30205, Lusaka — https://smartcarezambia.io/smartcare-library/smartcare-learning-videos/facility-users/access-control/
- SZI: `info@szi.gov.zm`, `(260-211) 254478`, Corner of Independence Avenue and Nationalist Road, Lusaka — https://www.szi.gov.zm/?page_id=614
- NHIMA: `info@nhima.co.zm`, toll-free `8000`, Head office Stand No. 27396, Public Service Pension Fund Building, Alick Nkhata road, Longacres Mall, Lusaka — https://www.nhima.co.zm/become-an-accredited-facility/
- ZICTA: `info@zicta.zm`, toll-free `7070` — https://www.zicta.zm/contact
- Data Protection Commission: `info@dataprotection.gov.zm` — https://www.dataprotection.gov.zm/about-us/

## Built (repo branch feat/smartcare-nhima-adapter-20261215)
`src/integrations/zambia-national/` — gate (flag + agreement reference + endpoint, else honest `not_connected` refusal), FHIR bundle export (Patient/Coverage/Encounter, typed NRC/NHIMA/SmartCare identifiers), HL7 v2 ADT^A04/A08 generation, SmartCare record mapping import/export with identity-match warnings, NHIMA claim payload (tariff-adjudicated via existing `src/utils/nhima.ts`, marked `prepared_not_submitted`), Smart Zambia de-identified aggregate report. Live push/eligibility/submit all refuse. Tests: `src/test/zambia-national-adapter-2026-12-15.test.ts` 7/7 pass.
Existing before this: NHIMA tariff/claim-bill utils, FHIR standard/import utils, HL7 lab parser, interoperability UI components.

## Prerequisites before any live connection
1. Data Protection Commission registration (controller/processor), DPO, localisation position.
2. HPCZ telehealth compliance for facilities/practitioners on the platform.
3. NHIMA: each facility accredited in its own right; ask NHIMA whether a vendor route / openIMIS pilot place exists.
4. MoH/SZI: MoU + HIE/SmartCare onboarding specification + credentials; security audit as required.
5. Only then implement transport against the issued specification and flip flags per facility.

## Never claim
"Integrated with SmartCare/NHIMA/Smart Zambia", NHIMA eligibility/approval answers, or claim submission from Doc' O Clock — until the owning authority confirms live connection in writing.
