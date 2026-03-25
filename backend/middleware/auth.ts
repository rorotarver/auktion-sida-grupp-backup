import { Socket } from "socket.io";
import { verifyToken } from "../services/authService";
import { NextFunction, Request, Response } from "express";



export interface AuthenticatedRequest extends Request {
    user?: {
        id: number;
    };
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'No token provided' });
        return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (!decoded) {
        res.status(401).json({ error: 'Invalid token' });
        return;
    }
    (req as AuthenticatedRequest).user = { id: decoded.id };
    next();

}

export function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void) {
<<<<<<< HEAD
    // const token = socket.handshake.auth?.token;

    // if(!token) {
    //     return next(new Error('Authentication error: No token provided'));
    // }

    // try {
    //     const decoded = verifyToken(token);
    //     if (!decoded) {
    //         return next(new Error('Authentication error: Invalid token'));
    //     }
    // } catch (err) {
    //     return next(new Error('Authentication error: Token verification failed'));
    // }
    // socket.data.userId = (verifyToken(token) as { id: number }).id;
=======
   // const token = socket.handshake.auth?.token;
  //  if(!token) {
      //  return next(new Error('Authentication error: No token provided'));
 //  }

 //   try {
  //      const decoded = verifyToken(token);
  //          return next(new Error('Authentication error: Invalid token'));
   //     }
   // } catch (err) {
   //     return next(new Error('Authentication error: Token verification failed'));
  //  }
  //  socket.data.userId = (verifyToken(token) as { id: number }).id; * //
>>>>>>> f069da24be3da66dc7b9741ef86e901110494a2d
    next();
}