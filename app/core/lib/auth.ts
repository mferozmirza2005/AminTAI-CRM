import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string;

export interface AuthUser {
	 id: string;
	 email: string;
	 first_name?: string;
	 last_name?: string;
}

export function verifyToken(token: string | undefined | null): AuthUser | null {
	 if (!token || !JWT_SECRET) return null;
	 try {
		 const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
		 return decoded;
	 } catch {
		 return null;
	 }
}

export async function getUserFromRequest(req: Request): Promise<AuthUser | null> {
	 // Prefer Authorization header if present
	 const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
	 if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
		 const token = authHeader.slice(7).trim();
		 const user = verifyToken(token);
		 if (user) return user;
	 }

	 // Fallback to cookie
	 try {
		 const cookieStore = await cookies();
		 const token = cookieStore.get("auth_token")?.value;
		 return verifyToken(token ?? null);
	 } catch {
		 return null;
	 }
}

export function requireAuth(user: AuthUser | null) {
	 if (!user) {
		 return {
			 status: 401,
			 body: { message: "Unauthorized" },
		 } as const;
	 }
	 return null;
}


