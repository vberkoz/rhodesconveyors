# Rhodes Conveyors Website

Marketing website for Rhodes Systems International, Inc. (RSI), showcasing custom conveyor systems and material handling solutions.

## Project Structure

```text
/
├── src/
│   ├── components/   # 30+ reusable Astro components
│   ├── layouts/      # Base layout with navigation
│   └── pages/        # Site pages and routes
├── public/           # Static assets (images, PDFs, logos)
├── docs/             # Content documentation and copy
├── cdk/              # AWS CDK infrastructure code
│   ├── bin/          # CDK app entry point
│   ├── lib/          # Stack definitions
│   └── test/         # Infrastructure tests
└── .amazonq/         # Development guidelines
```

## Commands

### Development
```bash
npm install          # Install dependencies
npm run dev          # Start dev server at localhost:4321
npm run build        # Build production site to ./dist/
npm run preview      # Preview production build
```

### Infrastructure
```bash
cd cdk
npm install          # Install CDK dependencies
npm run build        # Compile TypeScript
npm test             # Run tests
npm run cdk deploy   # Deploy to AWS
```

## Tech Stack

- **Frontend**: Astro v5.15.5, TypeScript, Lucide Icons
- **Infrastructure**: AWS CDK v2.215.0 (S3, CloudFront, Route53, ACM)
- **Deployment**: Automated via CDK to rhodesconveyors.vberkoz.com

## Key Features

- Static site generation with Astro
- Component-based architecture (30+ components)
- Product pages for overhead and towline conveyors
- Project gallery and client showcase
- Patent documentation
- Contact forms and newsletter signup
- Responsive design with modern UI
