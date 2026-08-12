# Flor de Nube — V1

Primera versión funcional del sitio de Flor de Nube: presencia web, menú interactivo, carrito, recolección inteligente, transferencia + WhatsApp, ubicación y teaser de tienda nacional.

## Ejecutar localmente

```bash
npm install
npm run dev
```

Para compilar producción:

```bash
npm run build
```

## Datos que debes confirmar antes de publicar

Edita `src/data/config.js`:

- `businessHours`: actualmente lunes a sábado, 08:30–18:00, domingo cerrado.
- `payment.bank`
- `payment.accountHolder`
- `payment.accountNumber`
- `lastOrderBufferMinutes` si Flor de Nube quiere bloquear nuevos pedidos algunos minutos antes del cierre.

## Lógica de pedidos

- Si la cafetería está abierta, ofrece recolección en 5, 10, 15, 20, 25 o 30 minutos, eliminando automáticamente tiempos que sobrepasen el cierre.
- Si está cerrada, busca el siguiente día abierto y ofrece horarios de recolección cada 30 minutos.
- El nombre usa `autocomplete="name"` y además se recuerda localmente para reducir fricción en próximas visitas.
- El pago de V1 es por transferencia. Sólo existe botón para copiar el número de cuenta/tarjeta.
- WhatsApp recibe el pedido estructurado; el cliente adjunta manualmente su comprobante.

## Arquitectura preparada para V2/V3

El menú y configuración están separados de la interfaz para facilitar después migración a Supabase (usuarios, pedidos, puntos, cashback, wallet, etc.) sin rehacer el frontend.
