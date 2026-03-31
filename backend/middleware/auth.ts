import { Socket } from "socket.io";



// export interface AuthenticatedRequest extends Request {
 //   user?: {
 //       id: number;
 //   };
//}


// Middleware to protect routes that require authentication
// export function requireAuth(req: Request, res: Response, next: NextFunction) {
 //   const authHeader = req.headers.authorization;
 //   if (!authHeader || !authHeader.startsWith('Bearer ')) {
 //       res.status(401).json({ error: 'No token provided' });
  //      return;
  //  }

 //   const token = authHeader.split(' ')[1];
 //   const decoded = verifyToken(token);
 //   if (!decoded) {
 //       res.status(401).json({ error: 'Invalid token' });
 //       return;
 //   }
  //  (req as AuthenticatedRequest).user = { id: decoded.id };
// next();

// }

// export function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void) {
 // void socket;
 // next();
// }