import 'express';

declare global {
  namespace Express {
    interface User {
      userId: string;
      email: string;
      roleId: string;
      roleName: string;
    }
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: Express.User;
  }
}

export {};

