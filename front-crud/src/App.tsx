import { useState, useEffect } from 'react';
import './App.css';

// dtos
interface Periferico {
  _id: string;
  nome: string;
}

interface Computer {
  _id: string;
  nome: string;
  cor: string;
  dataFabricacao: number;
  perifericos: Periferico[];
}

interface CreateComputerDto { 
  nome: string;
  cor: string;
  dataFabricacao: number;
}

interface CreatePerifericoDto {
  nome: string;
}

const API_URL = 'http://localhost:3000/computer';

function App() {
  const [computers, setComputers] = useState<Computer[]>([]); // armazena uma lista de computers, setComputers pra atualizar
  const [newComputer, setNewComputer] = useState<CreateComputerDto>({
    nome: '',
    cor: '',
    dataFabricacao: 0,
  });

  // function p busca todos os computadores do backend
  const fetchComputers = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Erro ao buscar computadores.');
      }
      const data = await response.json();
      setComputers(data);
    } catch (error) {
      console.error('Falha ao buscar:', error);
    }
  };

  // function p criar um novo computador
  const createComputer = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComputer),
      });
      if (!response.ok) {
        throw new Error('Erro ao criar computador.');
      }
      setNewComputer({ nome: '', cor: '', dataFabricacao: 0 });
      fetchComputers();
    } catch (error) {
      console.error('Falha ao criar:', error);
    }
  };

  const deleteComputer = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Erro ao deletar computador.');
      }
      fetchComputers();
    } catch (error) {
      console.error('Falha ao deletar:', error);
    }
  };

  const addPeriferico = async (computerId: string, perifericoData: CreatePerifericoDto) => {
    try {
      const response = await fetch(`${API_URL}/${computerId}/perifericos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(perifericoData),
      });
      if (!response.ok) {
        throw new Error('Erro ao adicionar periférico.');
      }
      // atualiza a lista pós add
      fetchComputers();
    } catch (error) {
      console.error('Falha ao adicionar periférico:', error);
    }
  };

  const removePeriferico = async (computerId: string, perifericoId: string) => {
    try {
      const response = await fetch(`${API_URL}/${computerId}/perifericos/${perifericoId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Erro ao remover periférico.');
      }
      // atualiza a lista pós remove
      fetchComputers();
    } catch (error) {
      console.error('Falha ao remover periférico:', error);
    }
  };

  // carrega os dados da inicialização
  useEffect(() => {
    fetchComputers();
  }, []);

  return (
    <div className="App">
      <h1>Gerenciamento de Computadores</h1>

      <div className="form-container">
        <h2>Adicionar Novo Computador</h2>
        <form onSubmit={createComputer}>
          <input
            type="text"
            placeholder="Nome"
            value={newComputer.nome}
            onChange={(event) => setNewComputer({ ...newComputer, nome: event.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Cor"
            value={newComputer.cor}
            onChange={(event) => setNewComputer({ ...newComputer, cor: event.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Ano de Fabricação"
            value={newComputer.dataFabricacao}
            onChange={(event) => setNewComputer({ 
              ...newComputer, dataFabricacao: parseInt(event.target.value) || 0 })}
            required
          />
          <button type="submit">Adicionar Computador</button>
        </form>
      </div>

      <hr />

      <div className="list-container">
        <h2>Lista de Computadores</h2>
        <ul>
          {computers.length > 0 ? (
            computers.map((computer) => (
              <li key={computer._id}>
                <div>
                  <strong>{computer.nome}</strong> ({computer.cor}) - Ano: {computer.dataFabricacao}
                </div>
                <button onClick={() => deleteComputer(computer._id)}>Excluir Computador</button>

                <div className="perifericos-container">
                  <h4>Periféricos</h4>

                  <form onSubmit={(event) => {
                    event.preventDefault();
                    const input = event.currentTarget.querySelector('input');
                    if (input && input.value) {
                      addPeriferico(computer._id, { nome: input.value });
                      input.value = ''; // clear no input
                    }
                  }}>
                    <input type="text" placeholder="Nome do Periférico" required />
                    <button type="submit">Adicionar Periférico</button>
                  </form>

                  <ul>
                    {computer.perifericos.length > 0 ? (
                      computer.perifericos.map((periferico) => (
                        <li key={periferico._id}>
                          {periferico.nome}
                          <button onClick={() => removePeriferico(computer._id, periferico._id)}>Remover</button>
                        </li>
                      ))
                    ) : (
                      <p>Nenhum periférico adicionado.</p>
                    )}
                  </ul>
                </div>
              </li>
            ))
          ) : (
            <p>Nenhum computador encontrado.</p>
          )}
        </ul>
      </div>
    </div>
  );
}

export default App;