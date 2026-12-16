# Atividade Avaliativa: Engenharia Reversa, Arquitetura e Modelagem

**Disciplina:** Arquitetura de Sistemas
**Professor:** Prof. Dr. Renato William Rodrigues de Souza
**Instituição:** IFCE Campus Boa Viagem, curso de Análise e Desenvolvimento de Sistemas
**Aluno(a):** Daniel Lima | **Matrícula:** [MATRÍCULA]

## Descrição da atividade

1. **Engenharia reversa de um sistema real em produção**, sem acesso ao código, baseada no comportamento: Delivery Lucas Pizzas (<https://lucaspizza.com.br/>). Tudo que não é observável diretamente está marcado como **inferência**.
2. **Comparação** com o sistema didático deste repositório (Pastelaria do Zé), que foi lido por completo.
3. **Refatoração** do sistema didático com separação de responsabilidades e aplicação de **Factory** e **Singleton**.

## Estrutura

| Arquivo | Conteúdo | Partes |
| :-- | :-- | :-- |
| `README.md` | Identificação e descrição | n/a |
| `analise.md` | Análise do sistema real, arquitetura, design e padrões | 1, 2, 3 e 4 |
| `comparacao.md` | Comparação real × didático, com os problemas do código | 5 |
| `modelagem.png` / `modelagem.dot` | Diagrama de classes UML (imagem e fonte) | 6 |
| `modelagem.md` | Entidades, classes, relacionamentos e justificativa | 6 |
| `melhorias.md` | Problemas, melhorias e reflexão crítica | 7 e 10 |
| `arquitetura.md` | Proposta de arquitetura e padrões para o sistema real | 8 e 9 |
| `refatoracao.md` | Refatoração aplicada ao sistema didático | desafio do README raiz |

O código refatorado está em `js/` e no `index.html` da raiz do repositório.

## Limitações

- A página `/finalizar` do sistema real retornou apenas metadados na leitura pública. O formulário de checkout e o envio do pedido **não foram observados**, então Cliente, Endereço e Pagamento são entidades esperadas, não observadas.
- O painel `/sistema` do sistema real não foi acessado.
- A interface do sistema refatorado não foi exercitada em navegador real. A lógica foi testada com Node (ver `refatoracao.md`).
