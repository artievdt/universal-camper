import { getAllBlogs } from '@/lib/repositories/blog.repository';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const blogs = await getAllBlogs();

    return NextResponse.json({
      blogs,
      total: blogs.length,
    });
  } catch (error) {
    console.error('Failed to fetch blogs:', error);

    return NextResponse.json({ message: 'Failed to load blogs' }, { status: 500 });
  }
}
