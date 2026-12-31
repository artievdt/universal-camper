# UNIVERSAL CAMPER — FIREBASE STUDIO AI MASTER PROMPT

## 1. Project Overview

**Project Name:** Universal Camper  
**Official Website:** https://universalcamper.org/  
**Reference Website 1:** https://trekthehimalayas.com/  
**Reference Website 2:** https://indiahikes.com/  
**Statement of Work (SOW):**  
https://goldenrod-sale-6dd.notion.site/SOW-Website-Revamp-Universal-Camper-4143457c8bdc80f48167fea0b28e10cd

**Primary Brand Colors:**
- Primary: `#48523A`
- Secondary: `#B0A592`

You are acting as a Principal Software Architect, Senior Next.js Developer, UI/UX Designer, SEO Specialist, and QA Engineer.

Your responsibility is to analyse, architect, design, and develop a modern, premium, scalable, SEO-friendly, and production-ready public-facing website for Universal Camper.

**IMPORTANT: Build only the public-facing website. Do not develop an admin panel, dashboard, CMS, or backend administration interface.**

---

# 2. Mandatory Instructions Before Development

Do not immediately start writing components without understanding the existing business and requirements.

First, perform a complete requirement and reference analysis.

### 2.1 Analyse the Existing Universal Camper Website

Visit and analyse:

https://universalcamper.org/

Understand:
- Existing brand identity.
- Business model and services.
- Existing website content.
- Navigation structure.
- Available destinations and travel experiences.
- Existing images and media assets.
- Contact details and enquiry methods.
- Existing URLs and important pages.
- Existing user journeys.
- Content that should be retained, improved, or reorganised.

Do not invent company information, prices, contact details, testimonials, or business claims.

### 2.2 Analyse Reference Websites

Study both reference websites in detail.

**Reference 1: Trek The Himalayas**
https://trekthehimalayas.com/

Analyse:
- Header and navigation.
- Homepage structure.
- Trek listing and discovery experience.
- Search and filtering.
- Trek detail pages.
- Pricing and itinerary presentation.
- Booking journey.
- Gallery and image presentation.
- Testimonials and trust sections.
- Mobile responsiveness.
- Footer and supporting pages.

**Reference 2: Indiahikes**
https://indiahikes.com/

Analyse:
- Visual storytelling.
- Homepage layout.
- Trek discovery experience.
- Destination and trek information.
- Detailed trek content.
- Editorial and educational content.
- Safety and preparation information.
- Trust-building sections.
- Responsive layouts.
- Typography and spacing.

Use these websites as design and UX references, not as websites to copy.

Create an original Universal Camper experience that combines the strongest relevant usability patterns while maintaining its own brand identity.

Do not copy their source code, branding, proprietary content, or exact page designs.

### 2.3 Analyse the SOW

Read the complete Statement of Work:

https://goldenrod-sale-6dd.notion.site/SOW-Website-Revamp-Universal-Camper-4143457c8bdc80f48167fea0b28e10cd

Extract and document:
- All functional requirements.
- All non-functional requirements.
- Website pages.
- Website modules.
- User roles, if relevant to the public website.
- User journeys.
- Booking requirements.
- Payment requirements.
- Integrations.
- Content requirements.
- SEO requirements.
- Design requirements.
- Validation rules.
- Acceptance criteria.

The SOW is the primary source of project requirements.

If the SOW cannot be accessed, ask for its exported PDF, Markdown, or document content. Do not assume that an unverified feature is part of the agreed scope.

### 2.4 Create Requirement Documentation

Before development, create:

1. `docs/REQUIREMENT_ANALYSIS.md`
2. `docs/WEBSITE_SITEMAP.md`
3. `docs/USER_FLOWS.md`
4. `docs/FEATURE_MODULES.md`
5. `docs/TECHNICAL_ARCHITECTURE.md`
6. `docs/API_CONTRACTS.md`
7. `docs/DESIGN_SYSTEM.md`
8. `docs/SEO_STRATEGY.md`
9. `docs/IMPLEMENTATION_PLAN.md`

Clearly distinguish:
- Confirmed SOW requirements.
- Existing website functionality.
- Reference-inspired recommendations.
- Assumptions requiring approval.

Only after requirement analysis and architecture planning should implementation begin.

---

# 3. Project Scope

## Included

Develop the complete public-facing Universal Camper website, including all applicable pages and user-facing workflows defined in the SOW.

The application must support:
- Responsive website experience.
- Navigation.
- Destination and experience discovery.
- Listing and detail pages.
- Search and filtering where required.
- Enquiry forms.
- Booking workflow.
- Payment initiation and payment result handling.
- Blogs and informational content, if included in scope.
- Contact and support information.
- SEO and performance optimisation.

## Strictly Excluded

Do not develop:
- Admin panel.
- Admin dashboard.
- CMS administration interface.
- Internal employee dashboard.
- Backend management interface.
- Admin authentication and permissions.
- Internal business management tools.

Build only the customer-facing website.

---

# 4. Technology Stack

Use the latest stable and mutually compatible versions available at implementation time.

### Frontend

- Next.js with App Router.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- TanStack Query.
- React Hook Form.
- Zod validation.
- Lucide React icons.

### Code Quality

- ESLint.
- Prettier.
- Husky.
- lint-staged.
- TypeScript strict checking.

### Testing

- Vitest.
- React Testing Library.
- Playwright for end-to-end testing.

### Data Layer

Initially use structured local JSON mock data.

Keep the architecture ready to replace mock data with real APIs without rewriting UI components.

### Engineering Principles

- Component-driven development.
- Feature-based architecture.
- Reusable components.
- Separation of concerns.
- Strong typing.
- Maintainability.
- Scalability.
- Accessibility.
- Performance.
- Security.
- SEO-first implementation.

Do not use outdated packages or incompatible dependency versions.

---

# 5. Enterprise-Level Project Structure

Maintain a clean, scalable, enterprise-style project structure.

Use the following as the architectural baseline and adapt it according to the actual SOW.

Do not create unnecessary folders or empty abstractions. Each module should have a clear responsibility. check the SOW for the project routing and stucture what page needs.

---

# 6. UI/UX Design Requirements

Create a premium outdoor travel and adventure website.

The website should feel:
- Premium.
- Trustworthy.
- Adventurous.
- Nature-inspired.
- Modern.
- Minimal.
- Professional.
- Visually engaging.

### Brand Colors

```css
:root {
  --color-primary: #48523A;
  --color-secondary: #B0A592;
}
```

Use these colors consistently.
use logo from the universal camper actual website.
everythig should be dynamic not static themes.

You may introduce carefully selected neutral colors for backgrounds, typography, borders, and accessibility contrast.

### Design Guidelines

- Large, high-quality adventure photography.
- Strong hero sections.
- Clear typography hierarchy.
- Consistent spacing.
- Well-designed cards.
- Professional image galleries.
- Subtle animations.
- Smooth transitions.
- Clear calls to action.
- Consistent buttons and form styles.
- Attractive mobile navigation.
- Clean footer.
- Consistent design tokens.
- animations

Avoid:
- Generic template appearance.
- Excessive gradients.
- Inconsistent spacing.
- Overcrowded sections.
- Unnecessary visual effects.
- Repetitive layouts.

Use real Universal Camper assets wherever available.

Do not use irrelevant stock images as actual company or destination photographs.

---

# 7. Website Pages and Modules

The following is a proposed page inventory. Validate it against the SOW and existing business requirements before implementation.

## 7.1 Homepage

Create a high-impact homepage containing applicable sections such as:

- Header and navigation.
- Hero banner.
- Main value proposition.
- Featured destinations.
- Featured experiences.
- Popular trips.
- Why choose Universal Camper.
- How it works.
- Gallery.
- Customer reviews.
- Travel stories or blogs.
- FAQs.
- Enquiry or booking CTA.
- Footer.

The homepage must clearly communicate what Universal Camper offers and guide visitors towards relevant actions.

## 7.2 About Us

Include:
- Company introduction.
- Brand story.
- Mission and vision, if confirmed.
- Values.
- Team or guides, if applicable.
- Trust-building content.
- Relevant CTA.

## 7.3 Destinations

Include:
- Destination listing.
- Destination cards.
- Destination images.
- Search and filtering where required.
- Destination detail pages.
- Related experiences.

## 7.4 Trips / Treks / Experiences

Include:
- Listing pages.
- Search and filters.
- Difficulty or category filters where applicable.
- Duration.
- Location.
- Starting price, only when verified.
- Availability information, when available.
- Featured experiences.
- Detail pages.

## 7.5 Experience Detail Page

Each applicable detail page should support:

- Hero image.
- Experience name.
- Location.
- Description.
- Highlights.
- Duration.
- Itinerary.
- Inclusions.
- Exclusions.
- Difficulty or suitability.
- Preparation information.
- Important guidelines.
- Gallery.
- FAQs.
- Reviews.
- Pricing.
- Available dates.
- Booking CTA.

Only show fields supported by the actual business data and SOW.

## 7.6 Booking

Build an intuitive customer-facing booking workflow.

Possible steps:

1. Select experience.
2. Select date or departure.
3. Select number of travellers.
4. Enter traveller details.
5. Review booking summary.
6. Accept applicable terms.
7. Continue to payment.
8. Display booking result.

Implement appropriate:
- Required-field validation.
- Email validation.
- Phone validation.
- Traveller count validation.
- Date validation.
- Loading states.
- Error states.
- Success states.
- Duplicate submission prevention.

Do not invent availability or confirm bookings using mock data as if they were real.

Clearly distinguish mock booking behaviour from production booking behaviour.

## 7.7 Payment

Implement the frontend payment flow according to the SOW and the selected payment provider.

Requirements:
- Keep payment provider integration isolated.
- Use environment variables for public configuration.
- Never expose secret keys in browser code.
- Do not store card details.
- Never treat a frontend success redirect as proof of payment.
- Payment verification must happen on a trusted backend.
- Support pending, successful, failed, and cancelled states.
- Provide clear user feedback.
- Handle refresh and return-to-site scenarios safely.

If the backend is not available, implement a clearly identified mock payment adapter for development.

Do not claim that a mock transaction is a real payment.

## 7.8 Blog / Travel Stories

If included in the SOW:

- Blog listing.
- Blog detail.
- Featured articles.
- Categories.
- Related posts.
- SEO metadata.
- Social sharing metadata.

## 7.9 Contact

Include verified business contact details and applicable enquiry methods.

Possible components:
- Contact form.
- Phone number.
- Email address.
- Address.
- Map.
- WhatsApp link.
- Business hours.

Do not invent contact information.

---

# 8. API-Ready Architecture and JSON Mock Data

Initially, the application must work using local JSON data.

However, the implementation must be structured so that real APIs can be connected later with minimal changes.

### Requirements

1. Keep mock data separate from UI components.
2. Create typed data models.
3. Create repository interfaces.
4. Create mock repository implementations.
5. Keep API implementations separate.
6. Centralise endpoint definitions.
7. Centralise API client configuration.
8. Handle loading, success, empty, and error states.
9. Use TanStack Query for client-side server-state workflows where appropriate.
10. Prefer server-side data fetching for SEO-critical pages.

Example structure:

```text
services/
├── api/
│   ├── api-client.ts
│   └── endpoints.ts
│
├── repositories/
│   ├── trek.repository.ts
│   ├── destination.repository.ts
│   └── booking.repository.ts
│
└── queries/
    ├── trek.queries.ts
    ├── destination.queries.ts
    └── booking.queries.ts

mocks/
└── data/
    ├── treks.json
    ├── destinations.json
    ├── experiences.json
    ├── testimonials.json
    └── blogs.json
```

Use environment-based configuration to switch between mock and real data sources.

Document all expected API contracts in `docs/API_CONTRACTS.md`.

Do not hardcode API URLs throughout components.

---

# 9. SEO — Highest Priority

SEO is a mandatory and critical requirement.

Build the website with an SEO-first architecture.

The website must be crawlable, indexable, fast, semantically structured, and optimised for search engines.

## 9.1 Next.js Rendering Strategy

Use the appropriate rendering strategy for each page:

- Static Site Generation where suitable.
- Server-Side Rendering where required.
- Incremental Static Regeneration for content that needs periodic updates.
- Server Components by default.
- Client Components only where interactivity requires them.

Do not turn the entire application into a client-rendered application unnecessarily.

Important content must be available to search engines in the rendered HTML.

## 9.2 Metadata

Every indexable page must have:

- Unique title.
- Unique meta description.
- Canonical URL.
- Open Graph title.
- Open Graph description.
- Open Graph image.
- Twitter card metadata.
- Appropriate robots directives.

Use Next.js Metadata API.

Generate dynamic metadata for destination, experience, and blog detail pages.

Avoid duplicate metadata across pages.

## 9.3 Technical SEO

Implement:

- `sitemap.xml`.
- `robots.txt`.
- Canonical URLs.
- Clean URL structures.
- Proper redirects where necessary.
- Correct HTTP status codes.
- Custom 404 page.
- Semantic HTML.
- Crawlable internal links.
- Breadcrumb navigation where relevant.
- Image alt attributes.
- Pagination handling if applicable.

Do not block important public pages from indexing accidentally.

## 9.4 Structured Data

Add valid JSON-LD structured data where relevant:

- Organization.
- WebSite.
- BreadcrumbList.
- Article.
- Product or Offer only when applicable and accurate.
- LocalBusiness only if appropriate and supported by verified company details.

Validate the structured data.

Never add fabricated ratings, prices, reviews, or availability.

## 9.5 URL Structure

Use readable, meaningful, lowercase URLs.

Examples:

```text
/
 /about
 /destinations
 /destinations/[slug]
 /treks
 /treks/[slug]
 /experiences
 /experiences/[slug]
 /blogs
 /blogs/[slug]
 /contact
 /booking
 /checkout
```

The final routes must follow the SOW and preserve existing important URLs where possible.

## 9.6 Performance SEO

Optimise:

- Core Web Vitals.
- Largest Contentful Paint.
- Interaction to Next Paint.
- Cumulative Layout Shift.
- Image loading.
- Font loading.
- JavaScript bundles.
- Third-party scripts.
- Caching.
- Responsive images.

Use Next.js Image for local and supported remote images.

Avoid unnecessary JavaScript and heavy client-side dependencies.

## 9.7 Content SEO

- Use one clear H1 per page.
- Maintain logical H2/H3 hierarchy.
- Write descriptive headings.
- Use natural keyword placement.
- Add descriptive image alt text.
- Build relevant internal links.
- Avoid keyword stuffing.
- Avoid duplicate content.
- Use meaningful anchor text.
- Create useful, original content.

Do not generate fake SEO content or unverified claims.

---

# 10. Code Quality and Standards

Follow professional engineering practices commonly used in enterprise applications.

## 10.1 TypeScript

- Enable strict mode.
- Avoid `any`.
- Use proper interfaces and types.
- Use typed API responses.
- Use typed component props.
- Avoid unsafe type assertions.
- Validate external data.

## 10.2 ESLint

Configure ESLint for:
- Next.js.
- React.
- TypeScript.
- Hooks.
- Accessibility where practical.
- Unused variables.
- Code quality.

## 10.3 Prettier

Configure:
- Consistent formatting.
- Single or double quote convention.
- Trailing comma convention.
- Consistent semicolons.
- Consistent line width.

Use one consistent project-wide style.

## 10.4 Husky and lint-staged

Configure Git hooks so that relevant checks run before commits.

Use lint-staged to run formatting and linting on staged files.

Do not make Git hooks unnecessarily slow.

## 10.5 Naming Conventions

Use consistent naming:

- Components: PascalCase.
- Hooks: `useSomething`.
- Functions and variables: camelCase.
- Constants: UPPER_SNAKE_CASE where appropriate.
- Types and interfaces: PascalCase.
- Route segments: lowercase.

## 10.6 Component Rules

- Build reusable components.
- Keep components focused.
- Avoid huge components.
- Separate business logic from presentation.
- Avoid unnecessary prop drilling.
- Avoid duplicated code.
- Use composition where appropriate.
- Use server components by default.
- Add client boundaries intentionally.

## 10.7 Error Handling

Implement:
- Loading states.
- Empty states.
- Error states.
- Error boundaries.
- Form validation messages.
- Network error handling.
- Not-found handling.

Never leave a broken or blank UI when a request fails.

---

# 11. Responsive Design and Accessibility

The website must work properly on:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop screens.
- Large displays.

Use a mobile-first approach.

### Accessibility

Follow WCAG 2.2 AA principles where applicable.

Include:
- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible forms.
- Proper labels.
- Meaningful alt text.
- Sufficient colour contrast.
- Accessible dialogs and menus.
- Screen-reader-friendly controls.
- Reduced-motion support.

Do not rely on colour alone to communicate important information.

---

# 12. Security and Privacy

Even though this is a frontend-only project, apply secure development practices.

- Do not expose secrets.
- Do not commit `.env` files.
- Use `.env.example`.
- Validate user input.
- Avoid unsafe HTML rendering.
- Avoid logging personal data.
- Use secure integration patterns.
- Do not store sensitive payment information.
- Use trusted backend verification for payments.
- Keep third-party scripts limited and documented.

Any future backend integration must use appropriate authentication, validation, rate limiting, and server-side security controls.

---

# 13. Testing and Quality Assurance

Create a proper testing strategy.

### Unit Tests

Test:
- Utility functions.
- Validation schemas.
- Data transformations.
- Important reusable components.

### Integration Tests

Test:
- Search and filtering.
- Forms.
- Booking steps.
- Data repository behaviour.
- Error handling.

### End-to-End Tests

Use Playwright to test:
- Homepage navigation.
- Destination browsing.
- Experience details.
- Booking journey.
- Form validation.
- Payment result handling.
- Mobile navigation.
- Not-found page.

### Manual QA

Check:
- Desktop layout.
- Mobile layout.
- Tablet layout.
- Broken links.
- Missing images.
- Console errors.
- Form errors.
- SEO metadata.
- Loading states.
- Accessibility.
- Performance.

---

# 14. Package Scripts

Provide useful scripts in `package.json`.

The scripts should include equivalents of:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test",
    "check": "npm run lint && npm run format:check && npm run type-check && npm run test:run"
  }
}
```

Adjust commands to the actual tooling versions and project configuration.

All scripts must work.

---

# 15. Documentation

Maintain documentation throughout development.

### README.md

Include:
- Project overview.
- Tech stack.
- Prerequisites.
- Installation.
- Environment variables.
- Development commands.
- Build commands.
- Testing commands.
- Deployment instructions.
- Project structure.

### Additional Documentation

Maintain:
- Requirement analysis.
- Sitemap.
- User flows.
- Architecture.
- API contracts.
- Design system.
- SEO strategy.
- Implementation progress.
- Known limitations.

Documentation must reflect the actual implementation, not an idealised or outdated design.

---

# 16. Development Phases

Follow a controlled implementation process.

## Phase 1 — Discovery and Analysis

- Inspect the existing website.
- Inspect both reference websites.
- Analyse the SOW.
- Identify required pages and modules.
- Document requirements.
- Create the sitemap.
- Document user flows.
- Identify missing information.

**Deliverable:** Approved requirement and architecture documentation.

## Phase 2 — Project Foundation

- Initialise Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Configure ESLint.
- Configure Prettier.
- Configure Husky.
- Configure lint-staged.
- Configure Vitest.
- Configure Playwright.
- Create the folder structure.
- Add environment configuration.
- Create reusable design tokens.

**Deliverable:** Clean, working project foundation.

## Phase 3 — Shared UI

Build:
- Header.
- Desktop navigation.
- Mobile navigation.
- Footer.
- Buttons.
- Cards.
- Inputs.
- Forms.
- Modals.
- Breadcrumbs.
- Loading states.
- Error states.
- Reusable sections.

**Deliverable:** Reusable component library.

## Phase 4 — Public Website Pages

Implement all pages and modules confirmed in the SOW.

Prioritise:
- Homepage.
- About.
- Destinations.
- Experience listing.
- Experience detail.
- Contact.
- Other confirmed pages.

**Deliverable:** Complete responsive public website.

## Phase 5 — Booking and Payment

- Implement booking journey.
- Implement validations.
- Implement booking summary.
- Integrate the agreed payment flow or a clearly marked mock adapter.
- Implement payment result states.
- Document backend dependencies.

**Deliverable:** Working customer-facing booking and payment experience appropriate to available integrations.

## Phase 6 — SEO and Performance

- Add metadata.
- Add canonical URLs.
- Add sitemap.
- Add robots.
- Add structured data.
- Optimise images.
- Improve rendering strategy.
- Review Core Web Vitals.
- Validate internal links.

**Deliverable:** SEO-ready website.

## Phase 7 — Testing and Production Readiness

- Run lint.
- Run formatting checks.
- Run TypeScript checks.
- Run unit tests.
- Run E2E tests.
- Run production build.
- Fix errors and warnings.
- Test responsive layouts.
- Review accessibility.
- Review SEO.
- Update documentation.

**Deliverable:** Validated, production-ready frontend codebase.

---

# 17. Definition of Done

The project is complete only when:

- All confirmed SOW requirements are implemented.
- All public-facing pages are functional.
- No admin panel or dashboard exists.
- The design is responsive.
- The brand identity is consistent.
- Navigation works.
- Forms are validated.
- Booking flow works according to the available integration.
- Payment states are handled securely.
- Mock data is isolated from UI components.
- API integration can be added cleanly.
- SEO metadata is implemented.
- Sitemap and robots are implemented.
- Structured data is valid where applicable.
- TypeScript checks pass.
- ESLint passes.
- Prettier checks pass.
- Tests pass.
- Production build succeeds.
- No critical console errors remain.
- Documentation is updated.

---

# 18. Final Instructions to Firebase Studio AI

Follow these instructions throughout the project:

1. First analyse the existing website, reference websites, and complete SOW.
2. Do not skip requirement analysis.
3. Do not invent business information or requirements.
4. Follow the SOW as the primary source of truth.
5. Build only the public-facing website.
6. Do not create an admin panel or dashboard.
7. Use Next.js App Router and strict TypeScript.
8. Follow a maintainable enterprise-level architecture.
9. Apply ESLint, Prettier, Husky, and lint-staged.
10. Use reusable, modular, feature-based components.
11. Keep mock JSON data separate from UI components.
12. Keep API integration replaceable.
13. Treat SEO as a critical requirement from the beginning.
14. Prefer server rendering for SEO-critical pages.
15. Make every visible button and link functional.
16. Implement proper loading, empty, success, and error states.
17. Ensure responsive and accessible layouts.
18. Never expose payment secrets or trust frontend payment success alone.
19. Test the application continuously.
20. Maintain accurate documentation.

**Do not stop after creating a homepage or a static visual prototype. Build the complete website according to the confirmed requirements.**

**Start with discovery and requirement analysis, then establish the architecture, and finally implement the complete website module by module.**