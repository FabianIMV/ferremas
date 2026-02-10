import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';

const lambda = new LambdaClient({
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
  },
});

export async function searchProducts(searchTerm = '', isCategorySearch = false) {
  const params = {
    FunctionName: 'consultaProductos',
    Payload: JSON.stringify({ body: JSON.stringify({ searchTerm, isCategorySearch }) }),
  };

  try {
    const data = await lambda.send(new InvokeCommand(params));
    const payload = JSON.parse(new TextDecoder().decode(data.Payload));
    const body = JSON.parse(payload.body);
    console.log(body);
    return body;
  } catch (error) {
    throw error;
  }
}

export async function manejaStock(productName, newStock) {
  const params = {
    FunctionName: 'manejaStock',
    Payload: JSON.stringify({ body: JSON.stringify({ productName, newStock }) }),
  };

  try {
    const data = await lambda.send(new InvokeCommand(params));
    const payload = JSON.parse(new TextDecoder().decode(data.Payload));
    const body = JSON.parse(payload.body);
    console.log(body);
    return body;
  } catch (error) {
    throw error;
  }
}