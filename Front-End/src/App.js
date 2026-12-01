
import Login from "./components/paginas/Login/Login";
import ResetSenha from "./components/paginas/Login/ReseteSenha";
import Dashboard from "./components/paginas/Dashboard/Dashboard";
import Perfil from "./components/paginas/Perfil/Perfil";
import Servidores from "./components/paginas/Servidores/Servidores";
import DetalhesServidor from "./components/paginas/DetalhesServidor/DetalhesServidor";
import Infraestrutura from "./components/paginas/Infraestrutura/Infraestrutura";
import Analises from "./components/paginas/Analises/Analises";
import Previsoes from "./components/paginas/Previsoes/Previsoes";
import Custos from "./components/paginas/Custos/Custos";
import Recomendacoes from "./components/paginas/Recomendacoes/Recomendacoes";
import Configuracoes from "./components/paginas/Configuracoes/Configuracoes";
import AlertasInfraestrutura from "./components/AlertasInfraestrutura";

import { Route, Routes } from "react-router-dom";


function App() {
  return (
    <>

        <AlertasInfraestrutura />
        <Routes>
         
          <Route path="/" element={<Login />} />
          <Route path="/mudar-senha" element={<ResetSenha />} />
      
          <Route path="/home" element={<Dashboard />} />
          <Route path="/perfil" element={<Perfil />} />

          <Route path="/servidores" element={<Servidores />} />

          <Route path="/servidores/:id" element={<DetalhesServidor />} />
          <Route path="/analises" element={<Analises />} />
          <Route path="/previsoes" element={<Previsoes />} />

          <Route path="/infraestrutura" element={<Infraestrutura />} />

          <Route path="/custos" element={<Custos />} />
          <Route path="/recomendacoes" element={<Recomendacoes />} />
          <Route path="/configuracoes" element={<Configuracoes />} />


        </Routes>
   

    </>
  );
}

export default App;
