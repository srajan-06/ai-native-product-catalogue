
## `DECISIONS.md`

```md
# Decisions and assumptions

## Assumptions

- “Top rated” means the five products with the highest rating value returned by the product source.
- Search matches product title, description, and category, without case sensitivity.
- Enquiry contact details require a name and valid email address. Phone and message are optional.
- Fake Store API is acceptable for sample product data, as allowed by the assessment.
- Product images are served by the external product source.

## Design decisions

- The React client calls the Node API; it does not call Fake Store API directly.
- The backend maps external product data into an application-owned `Product` type through a product source adapter. This keeps the rest of the app independent of Fake Store API's field names.
- Product filtering and featured selection live in a service rather than in route handlers or UI components.
- A strategy or factory was not added for featured selection because the proof of concept currently has one selection rule. If selection becomes configurable (for example, editorial picks versus highest-rated), a strategy interface could be justified.
- Email delivery is behind an `EmailSender` interface. The current console implementation formats and logs a mock notification; it does not send email.
- The app is intentionally small. Caching, persistence, queues, authentication, and deployment infrastructure were left out of the proof of concept.

## Simplifications and gaps

- The sales inbox email requirement is not fully implemented. The mock sender demonstrates the notification boundary but does not deliver an email.
- Enquiries are not persisted.
- Product data is fetched from the external API and depends on that service being reachable.
- Featured products are selected from ratings because the brief does not describe an editorial configuration mechanism.

## How the design can evolve

- Replace the product source adapter with a database-backed implementation while keeping the client-facing product contract stable.
- Add caching and pagination to reduce repeated upstream requests and improve response times as catalogue traffic grows.
- Add an email provider adapter behind `EmailSender`; move delivery to a queue if delivery volume or reliability requirements justify it.
- Persist enquiries if the business needs a durable audit trail.
- Introduce a product selection strategy only when there are multiple real selection rules to support.

## Next steps with another day

1. Configure and verify real email delivery to a sales inbox using a reviewer-friendly setup.
2. Add tests for product filtering, featured selection, invalid enquiry submissions, and the happy path.
3. Add request timeouts and a documented fallback for upstream product API failures.
4. Improve accessibility and verify the responsive layout.
5. Add persistence only after confirming the required enquiry retention behavior.