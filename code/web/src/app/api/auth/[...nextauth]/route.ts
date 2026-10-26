// Re-exports NextAuth's route handlers. They receive the request object directly and do not
// take params/searchParams props, so the async request API migration does not apply here.
export { GET, POST } from './auth';
