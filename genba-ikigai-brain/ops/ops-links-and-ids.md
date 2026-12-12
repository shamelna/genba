---
type: ops
title: Links, IDs and endpoints
source: MARKETING_RESOURCES §2; FIREBASE_IMAGE_LINKS §15; memory notes
status: current
updated: 2026-11-03
aliases: []
---

# Links, IDs and endpoints

No credentials are stored here.
- Course page: https://genba.kaizenacademy.education/course/ (Teachable lives under academy.continuousimprovement.education)
- Companion app: https://genba.kaizenacademy.education
- Assessment (free): https://genba.kaizenacademy.education/assessment/
- Feedback app: https://genba.kaizenacademy.education/course/feedback/; function endpoint https://us-central1-genba-d778a.cloudfunctions.net/submitFeedback; Firebase project genba-d778a
- **Book purchase (only link):** https://mybook.to/MarkForkun-GenbaIkigai
- Webinar recording (25 Aug 2026): https://youtu.be/UY_2X2y_FWw
- Direct webinar-offer purchase: https://academy.continuousimprovement.education/purchase?product_id=6831426 (dated)
- Corporate discovery form: https://forms.cloud.microsoft/r/wvsKDaErx1; post-webinar reservation form and a Calendly consultation link are in the raw marketing and memory notes
- Notion: Ahmed's task logging database 1cd332c0ecfd4726a78bccd0bcb4df82; Genba Ikigai Meetings 734f9314-d1f7-82f9-818a-87c613955d38; Social Media Tasks 276f9314-d1f7-80ed-88f9-000bbbc09986; Notion presenter pack parent page 334f9314-d1f7-8087-88f9-d23e22f1ba8e; All Meeting Actions Tracker de058652-79f1-4f66-85ce-274d242a1029 (naming conflict, see [[known-discrepancies]]); Assessment Takers database 3b0f9314-d1f7-80e9-855d-eafc17587571 (leads from [[assessment-app]])
- Teachable course gating app sign-in: course ID 2959484 (`TEACHABLE_COURSE_ID` overridable); SSO token endpoint sso.teachable.com (not developers.teachable.com)
- Progress dashboard site: genba-progress (hosting target `progress` in progress/.firebaserc); deploy via [[deploy-genba-apps]] or progress/deploy_now.bat
- Root Cloud Functions base: https://us-central1-genba-d778a.cloudfunctions.net — teachableCallback, saveAssessment, sendAssessmentEmail, getAssessmentResults, submitCohortLead, sendExamPassEmail, submitFeedback, senseiFeedback (callable)
- Workspace root (all four codebases): C:\Users\eng_a\Documents\Genba Ikigai — structure in [[project-structure-and-deployment-doc]]
- Course production corpus: OneDrive `Ahmed\Kaizen\Kaizen made Easy\Partnerships\Mark Forkun\Courses\Foundation` (second workspace root; ~20 GB; digests in raw/foundation-onedrive/, INDEX.md lists media) — [[foundation-onedrive-library]]

## Connects to
- This **supports** [[write-marketing-post]], [[process-meeting-transcript]]
- This **is used by** [[teachable]], [[firebase]], [[notion]]
