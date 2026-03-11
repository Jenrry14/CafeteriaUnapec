import { NextRequest, NextResponse } from 'next/server'

const API_URL = 'http://localhost:5000/api/proveedores'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const rnc = searchParams.get('rnc')
    const nombre = searchParams.get('nombre')

    let url = API_URL
    if (rnc || nombre) {
      url = `${API_URL}/buscar?${rnc ? `rnc=${rnc}` : `nombre=${nombre}`}`
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json(
      { message: 'Error de conexión con el servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json(
      { message: 'Error de conexión con el servidor' },
      { status: 500 }
    )
  }
}
