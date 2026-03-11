import { NextRequest, NextResponse } from 'next/server'

const API_URL = 'http://localhost:5000/api/reportes/inventario'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const params = new URLSearchParams()
    if (searchParams.get('marcaid')) params.append('marcaid', searchParams.get('marcaid')!)
    if (searchParams.get('proveedorid')) params.append('proveedorid', searchParams.get('proveedorid')!)

    const url = params.toString() ? `${API_URL}?${params.toString()}` : API_URL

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
