// Utilidades compartidas de formato para el frontend (sin precios ni cálculos fijos)
function dinero(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return '$0.00';
    return '$' + numero.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}