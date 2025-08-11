import HomeClient from './home-client';

export default async function HomePage() {
  // Ya no pasamos datos estáticos, el cliente los obtendrá dinámicamente
  return <HomeClient />;
}