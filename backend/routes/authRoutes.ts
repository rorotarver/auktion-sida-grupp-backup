import { app } from "../server";
import { RowDataPacket } from "mysql2";
import { dbQuery } from "../data/mysql";
import { generateToken } from "../services/authService";

interface LoginBody {
    email: string;
}



app.post('/api/auth/login', async (req, res) => {
    const { email } = req.body;
    if (typeof email !== 'string' || email.trim() === '') {
        res.status(400).json({ error: 'Email is required' });
        return;
    }
    try {        
        type CustomerRow = RowDataPacket & {
            id: number;
            first_name: string;
            last_name: string;
        };

        const rows = await dbQuery<CustomerRow>('SELECT id, email, first_name, last_name FROM customers WHERE email = ? LIMIT 1', [email.trim()]);
        if (rows.length === 0) {
            res.status(401).json({ error: 'No user found with that email' });
            return;
        } 
        
        const customer = rows[0];
        const token = generateToken({ id: customer.id });
        res.json({
             token,
             customer: {
                id: customer.id,
                email: customer.email,
                name: `${customer.first_name} ${customer.last_name}`
             }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Kunde inte logga in' });
    }
});




