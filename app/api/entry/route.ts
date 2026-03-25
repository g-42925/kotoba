import db from '@/lib/db';
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest){
  const params = await request.json()
  try{
    await db.prepare('INSERT INTO words (word) VALUES (?)').run(
      params.word
    )

    return NextResponse.json(
      {done:true}
    )
  }
  catch(e:any){
    return NextResponse.json({
      done:false
    })
  }
}