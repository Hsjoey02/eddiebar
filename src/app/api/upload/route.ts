import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(req: Request) {
    try {
        const data = await req.formData();
        const file: File | null = data.get('file') as unknown as File;
        
        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Generate a secure unique filename
        const timestamp = Date.now();
        const originalName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
        const filename = `${timestamp}_${originalName}`;
        
        // Define path to public/images/uploads directory
        const uploadsDir = join(process.cwd(), 'public', 'images', 'uploads');
        const filepath = join(uploadsDir, filename);

        // Make sure the uploads directory exists (Next.js doesn't do this by default, but public/images already might. 
        // We'll trust it exists or fs/promises will fail and we can catch it, but better to ensure existence)
        const fs = require('fs');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }

        // Write the file
        await writeFile(filepath, buffer);

        // Return the public URL
        const fileUrl = `/images/uploads/${filename}`;
        
        return NextResponse.json({ success: true, url: fileUrl });
    } catch (e: any) {
        console.error('Upload Error:', e);
        return NextResponse.json({ success: false, error: 'Failed to upload file' }, { status: 500 });
    }
}
