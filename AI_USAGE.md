# AI usage notes

## Tools and models

- AI assistant: OpenAI Codex
- Model: 6 Luna
- Editor: Cursor

## Plan

The work was approached as a small vertical slice:

1. Understand the assessment and identify requirements and assumptions.
2. Set up a React/TypeScript client and Node/TypeScript API.
3. Add product API routes behind a backend product source adapter.
4. Connect the client to the backend for catalogue browsing, search, categories, and product details.
5. Add an enquiry form and a mock email notification boundary.
6. Review the solution and document decisions, limitations, and setup.

## Key prompts and decisions

1. Asked the assistant to explain the assessment before beginning implementation.
2. Asked for architecture and flow diagrams, then emphasized extensibility, future load, OOP, and SOLID principles.
3. Asked to use Strategy only when it solves a real variation; the featured-product rule remained a direct service rule because there is only one policy.
4. Shared the Fake Store API DNS failure; this led to distinguishing an upstream connectivity problem from an application code issue.
5. Shared frontend loading errors and browser information; this led to logging request failures separately and correcting the client/backend integration.

## AI output review

- Reviewed generated setup and application code while copying it into the project.
- Investigated product loading failures by checking the backend endpoints and browser developer tools.
- Confirmed the backend product endpoints return product arrays.
- The current email sender is a mock that logs a notification. It does not satisfy real email delivery to the sales inbox and is documented as a limitation.

## Time spent

Enter actual approximate time before submission:

- Planning: 80 minutes
- Building: 60 minutes
- Testing/debugging: 30 minutes
- Reviewing and documentation: 10 minutes
- Total: 180 minutes