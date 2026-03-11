import { NextRequest, NextResponse } from 'next/server'

const API_URL = 'http://localhost:5000/api/facturacion'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const numfactura = searchParams.get('numfactura')
    const usuarioid = searchParams.get('usuarioid')
    const fechainicio = searchParams.get('fechainicio')
    const fechafin = searchParams.get('fechafin')

    let url = API_URL
    if (numfactura || usuarioid || (fechainicio && fechafin)) {
      const params = new URLSearchParams()
      if (numfactura) params.append('numfactura', numfactura)
      if (usuarioid) params.append('usuarioid', usuarioid)
      if (fechainicio) params.append('fechainicio', fechainicio)
      if (fechafin) params.append('fechafin', fechafin)
      url = `${API_URL}/buscar?${params.toString()}`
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
