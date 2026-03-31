import dotenv from 'dotenv';
import { createPool } from 'mysql2/promise';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
dotenv.config();

type QueryParam = string | number | boolean | null | Date;

export const pool = createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT || '3306'),
    charset: 'utf8mb4',
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4' // För svenska bokstäver ska fungera i databasen
});


export async function dbQuery<T extends RowDataPacket>(sql: string, params: QueryParam[] = []): Promise<T[]> {
    const [rows] = await pool.query<T[]>(sql, params);
    return rows;
}

export async function dbExecute(sql: string, params: QueryParam[] = []): Promise<ResultSetHeader> {
    const [result] = await pool.execute<ResultSetHeader>(sql, params);
    return result;
}

export async function testDataBaseConnection(): Promise<boolean> {
    try {
        const connection = await pool.getConnection();
        connection.release();
        return true;
    } catch (error) {
        console.error('Database connection failed:', error);
        return false;
    }
}
