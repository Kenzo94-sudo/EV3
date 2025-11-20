const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function fibonacci(n) {
  let a = 0, b = 1;
  let resultado = [];

  for (let i = 0; i < n; i++) {
    resultado.push(a);
    [a, b] = [b, a + b];
  }

  return resultado;
}

rl.question("¿Cuántos números de Fibonacci deseas generar? ", (input) => {
  const cantidad = parseInt(input, 10);

  if (!isNaN(cantidad) && cantidad > 0) {
    const serie = fibonacci(cantidad);
    console.log('Los primeros ${cantidad} números de Fibonacci son:');
    console.log(serie.join(", "));
  } else {
    console.log("Por favor ingresa un número válido mayor que 0.");
  }

  rl.close();
});