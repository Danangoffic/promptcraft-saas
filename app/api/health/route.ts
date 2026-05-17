export async function GET() {
  return Response.json({
    ok: true,
    service: 'promptcraft-saas',
    timestamp: new Date().toISOString()
  });
}
