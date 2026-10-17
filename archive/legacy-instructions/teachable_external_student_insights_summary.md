# Teachable API for External Student Insights

## Short answer
Yes — **Teachable’s API and webhooks can be used to power an external student-insights page**. The best setup depends on whether the page is **student-facing** (each student sees only their own data) or **admin/coach-facing** (you generate insights for all students centrally). citeturn2search3turn2search10

## What Teachable can provide for insights
Teachable exposes **course progress** data through API endpoints that are useful for dashboards and student analytics:  
- `GET /v1/current_user/courses/{course_id}/progress` returns progress for the **currently authenticated user**. citeturn2search1turn2search5  
- `GET /v1/current_user/courses` returns the list of courses for the current user. citeturn2search4  
- `GET /v1/courses/{course_id}/progress?user_id=...` returns progress for a **specific user** in a course when using the admin-style API. citeturn2search2turn2search5  

These endpoints are enough to calculate common metrics such as completion percentage, completed lectures, and course-by-course progress. citeturn2search1turn2search2

## API vs. webhooks
Teachable supports both **API** and **webhooks**, and they are designed for complementary use:  
- **API** is request-based: your app asks Teachable for data whenever needed. citeturn2search10turn2search14  
- **Webhooks** are event-based: Teachable pushes data to your server when something happens. citeturn2search10turn2search8  

For an external insights page, a strong pattern is to use the API for fetching current state and webhooks for near-real-time updates. citeturn2search10turn2search7

## Useful webhook events for student insights
Teachable documents events that are especially useful for learner dashboards and analytics, including:  
- `LectureProgress.created` — a user completes a lecture. citeturn2search20  
- `Enrollment.completed` — a user completes 100% of a course. citeturn2search20turn2search10  
- `Enrollment.created` — a user enrolls in a course. citeturn2search20  
- `Response.created` — a user completes a graded quiz. citeturn2search20turn2search5  

These events let you update your own database immediately when student activity happens, rather than repeatedly polling Teachable. citeturn2search20turn2search8

## Plan requirement
Teachable’s docs state that **API access requires the Growth plan or higher**. citeturn2search14turn2search10  
Teachable also states that **webhooks are available on the Growth plan and up**. citeturn2search10turn2search7

## Option 1: Student-facing external page (recommended)
If your goal is: **each student logs into your external page and sees only their own insights**, then the best fit is **OAuth**.  

Teachable’s OAuth flow allows students to authorize a third-party app using their Teachable credentials. The high-level flow is:  
1. The school owner registers an OAuth app in **Settings → OAuth apps** and receives a **Client ID** and **Client Secret**. citeturn2search16turn2search15  
2. The student is redirected to Teachable’s authorization URL and grants the app the requested scopes. citeturn2search16turn2search15  
3. Teachable redirects back with an authorization code. citeturn2search16  
4. Your app exchanges that code for an **access token** and then makes API calls **on behalf of the student**. citeturn2search16turn2search18  

This is the cleanest and safest way to show student-specific insights on an external dashboard. citeturn2search15turn2search1

### OAuth notes
- The authorization URL requires parameters such as `client_id`, `response_type=code`, and scopes. citeturn2search16  
- Access tokens expire in **7200 seconds (2 hours)** and can be refreshed using `POST /v1/current_user/oauth2/token`. citeturn2search18

## Option 2: Admin/coach-facing or centrally-generated insights
If your goal is: **you want to generate insights for all students and show them externally**, then use the **Admin API** from your backend.  

Teachable’s admin-style API uses an **API key** in the request header (`apiKey` / `apikey` depending on the doc example). Teachable’s docs emphasize that the API key should be kept secure and **must not be exposed**. citeturn2search17turn2search19

This means:  
- Put the API key only on your **server/backend**. citeturn2search17turn2search19  
- Never embed it in frontend/browser JavaScript. citeturn2search17  
- Have your backend fetch Teachable data and return only the allowed insight results to the student or staff interface. citeturn2search14turn2search17

## Recommended architecture
A practical architecture for an external insights page looks like this:  
1. **Frontend**: your website or app where a student or staff member logs in.  
2. **Backend**: securely stores Teachable API credentials or OAuth tokens and makes calls to Teachable. citeturn2search14turn2search17  
3. **Webhook receiver**: an endpoint on your server that receives Teachable events like `LectureProgress.created` or `Enrollment.completed`. citeturn2search8turn2search20  
4. **Your database**: stores summarized progress/activity data so the dashboard loads quickly and can show trends over time.  

This pattern gives you both security and good performance. citeturn2search10turn2search8

## Example insights you can build
Using the documented endpoints and events, you can create metrics such as:  
- Course completion percentage. citeturn2search1turn2search2  
- Last completed lecture / recent activity. citeturn2search20turn2search1  
- Course completion milestones. citeturn2search20turn2search10  
- Enrollment history and course-start/course-end triggers. citeturn2search20turn2search8  
- Quiz response tracking, where applicable. citeturn2search20turn2search5

## Important limitations / realities
- Teachable clearly supports **progress and event data**, but any advanced “insights” layer (risk scoring, pacing, engagement scoring, recommendations) would usually be something **you calculate in your own system**, not something Teachable generates for you out of the box. citeturn2search1turn2search2turn2search20  
- If you want fast, historical, and rich analytics, you’ll likely want to copy relevant events/progress data into your own database using webhooks plus periodic API sync. citeturn2search10turn2search8turn2search7

## Bottom line
**Yes** — Teachable can support an external student-insights page.  
- Use **OAuth + current_user endpoints** when each student should access **their own** insights. citeturn2search15turn2search1turn2search4  
- Use the **Admin API on your backend** when you want to generate insights **centrally for all students**. citeturn2search14turn2search17turn2search2  
- Add **webhooks** if you want near-real-time updates and less polling. citeturn2search10turn2search20turn2search8

## Sources
- Teachable Developer Hub: https://docs.teachable.com/ citeturn2search3  
- Quickstart Guide: https://docs.teachable.com/docs/quickstart-guide citeturn2search14  
- Authentication: https://docs.teachable.com/docs/authentication citeturn2search17  
- Requests: https://docs.teachable.com/docs/requests citeturn2search19  
- OAuth Overview: https://docs.teachable.com/docs/overview-2 citeturn2search15  
- OAuth Quickstart Guide: https://docs.teachable.com/docs/oauth-quickstart-guide citeturn2search16  
- Refreshing access tokens: https://docs.teachable.com/docs/refreshing-access-tokens citeturn2search18  
- Current user courses: https://docs.teachable.com/reference/get_v1-current-user-courses citeturn2search4  
- Current user course progress: https://docs.teachable.com/reference/get_v1-current-user-courses-course-id-progress citeturn2search1  
- Course progress by user: https://docs.teachable.com/reference/courseprogress citeturn2search2  
- Webhooks overview: https://docs.teachable.com/docs/overview-1 citeturn2search10  
- Add and manage webhooks: https://docs.teachable.com/docs/add-and-manage-webhooks citeturn2search8  
- Webhook events and data: https://docs.teachable.com/docs/available-events citeturn2search20  
- Changelog: https://docs.teachable.com/changelog citeturn2search5
