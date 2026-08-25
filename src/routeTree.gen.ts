/* eslint-disable */
// @ts-nocheck
// Route tree for CCN Gestão dashboard.

import { Route as rootRouteImport } from './routes/__root'
import { Route as IndexRouteImport } from './routes/index'
import { Route as FaturamentoRouteImport } from './routes/faturamento'
import { Route as CarteiraPrevisaoRouteImport } from './routes/carteira-previsao'
import { Route as PortfolioPacRouteImport } from './routes/portfolio-pac'
import { Route as CoordenadoresRouteImport } from './routes/coordenadores'
import { Route as ProjetosRouteImport } from './routes/projetos'
import { Route as QualidadeDadosRouteImport } from './routes/qualidade-dados'
import { Route as RelatoriosRouteImport } from './routes/relatorios'
import { Route as LoginRouteImport } from './routes/login'
import { Route as AlterarSenhaRouteImport } from './routes/alterar-senha'
import { Route as UsuariosRouteImport } from './routes/usuarios'
import { Route as ImportacaoDadosRouteImport } from './routes/importacao-dados'

const IndexRoute = IndexRouteImport.update({ id: '/', path: '/', getParentRoute: () => rootRouteImport } as any)
const FaturamentoRoute = FaturamentoRouteImport.update({ id: '/faturamento', path: '/faturamento', getParentRoute: () => rootRouteImport } as any)
const CarteiraPrevisaoRoute = CarteiraPrevisaoRouteImport.update({ id: '/carteira-previsao', path: '/carteira-previsao', getParentRoute: () => rootRouteImport } as any)
const PortfolioPacRoute = PortfolioPacRouteImport.update({ id: '/portfolio-pac', path: '/portfolio-pac', getParentRoute: () => rootRouteImport } as any)
const CoordenadoresRoute = CoordenadoresRouteImport.update({ id: '/coordenadores', path: '/coordenadores', getParentRoute: () => rootRouteImport } as any)
const ProjetosRoute = ProjetosRouteImport.update({ id: '/projetos', path: '/projetos', getParentRoute: () => rootRouteImport } as any)
const QualidadeDadosRoute = QualidadeDadosRouteImport.update({ id: '/qualidade-dados', path: '/qualidade-dados', getParentRoute: () => rootRouteImport } as any)
const RelatoriosRoute = RelatoriosRouteImport.update({ id: '/relatorios', path: '/relatorios', getParentRoute: () => rootRouteImport } as any)
const LoginRoute = LoginRouteImport.update({ id: '/login', path: '/login', getParentRoute: () => rootRouteImport } as any)
const AlterarSenhaRoute = AlterarSenhaRouteImport.update({ id: '/alterar-senha', path: '/alterar-senha', getParentRoute: () => rootRouteImport } as any)
const UsuariosRoute = UsuariosRouteImport.update({ id: '/usuarios', path: '/usuarios', getParentRoute: () => rootRouteImport } as any)
const ImportacaoDadosRoute = ImportacaoDadosRouteImport.update({ id: '/importacao-dados', path: '/importacao-dados', getParentRoute: () => rootRouteImport } as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/faturamento': typeof FaturamentoRoute
  '/carteira-previsao': typeof CarteiraPrevisaoRoute
  '/portfolio-pac': typeof PortfolioPacRoute
  '/coordenadores': typeof CoordenadoresRoute
  '/projetos': typeof ProjetosRoute
  '/qualidade-dados': typeof QualidadeDadosRoute
  '/relatorios': typeof RelatoriosRoute
  '/login': typeof LoginRoute
  '/alterar-senha': typeof AlterarSenhaRoute
  '/usuarios': typeof UsuariosRoute
  '/importacao-dados': typeof ImportacaoDadosRoute
}
export interface FileRoutesByTo extends FileRoutesByFullPath {}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/faturamento': typeof FaturamentoRoute
  '/carteira-previsao': typeof CarteiraPrevisaoRoute
  '/portfolio-pac': typeof PortfolioPacRoute
  '/coordenadores': typeof CoordenadoresRoute
  '/projetos': typeof ProjetosRoute
  '/qualidade-dados': typeof QualidadeDadosRoute
  '/relatorios': typeof RelatoriosRoute
  '/login': typeof LoginRoute
  '/alterar-senha': typeof AlterarSenhaRoute
  '/usuarios': typeof UsuariosRoute
  '/importacao-dados': typeof ImportacaoDadosRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths: '/' | '/faturamento' | '/carteira-previsao' | '/portfolio-pac' | '/coordenadores' | '/projetos' | '/qualidade-dados' | '/relatorios' | '/login' | '/alterar-senha' | '/usuarios' | '/importacao-dados'
  fileRoutesByTo: FileRoutesByTo
  to: FileRouteTypes['fullPaths']
  id: '__root__' | FileRouteTypes['fullPaths']
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  FaturamentoRoute: typeof FaturamentoRoute
  CarteiraPrevisaoRoute: typeof CarteiraPrevisaoRoute
  PortfolioPacRoute: typeof PortfolioPacRoute
  CoordenadoresRoute: typeof CoordenadoresRoute
  ProjetosRoute: typeof ProjetosRoute
  QualidadeDadosRoute: typeof QualidadeDadosRoute
  RelatoriosRoute: typeof RelatoriosRoute
  LoginRoute: typeof LoginRoute
  AlterarSenhaRoute: typeof AlterarSenhaRoute
  UsuariosRoute: typeof UsuariosRoute
  ImportacaoDadosRoute: typeof ImportacaoDadosRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/': { id: '/'; path: '/'; fullPath: '/'; preLoaderRoute: typeof IndexRouteImport; parentRoute: typeof rootRouteImport }
    '/faturamento': { id: '/faturamento'; path: '/faturamento'; fullPath: '/faturamento'; preLoaderRoute: typeof FaturamentoRouteImport; parentRoute: typeof rootRouteImport }
    '/carteira-previsao': { id: '/carteira-previsao'; path: '/carteira-previsao'; fullPath: '/carteira-previsao'; preLoaderRoute: typeof CarteiraPrevisaoRouteImport; parentRoute: typeof rootRouteImport }
    '/portfolio-pac': { id: '/portfolio-pac'; path: '/portfolio-pac'; fullPath: '/portfolio-pac'; preLoaderRoute: typeof PortfolioPacRouteImport; parentRoute: typeof rootRouteImport }
    '/coordenadores': { id: '/coordenadores'; path: '/coordenadores'; fullPath: '/coordenadores'; preLoaderRoute: typeof CoordenadoresRouteImport; parentRoute: typeof rootRouteImport }
    '/projetos': { id: '/projetos'; path: '/projetos'; fullPath: '/projetos'; preLoaderRoute: typeof ProjetosRouteImport; parentRoute: typeof rootRouteImport }
    '/qualidade-dados': { id: '/qualidade-dados'; path: '/qualidade-dados'; fullPath: '/qualidade-dados'; preLoaderRoute: typeof QualidadeDadosRouteImport; parentRoute: typeof rootRouteImport }
    '/relatorios': { id: '/relatorios'; path: '/relatorios'; fullPath: '/relatorios'; preLoaderRoute: typeof RelatoriosRouteImport; parentRoute: typeof rootRouteImport }
    '/login': { id: '/login'; path: '/login'; fullPath: '/login'; preLoaderRoute: typeof LoginRouteImport; parentRoute: typeof rootRouteImport }
    '/alterar-senha': { id: '/alterar-senha'; path: '/alterar-senha'; fullPath: '/alterar-senha'; preLoaderRoute: typeof AlterarSenhaRouteImport; parentRoute: typeof rootRouteImport }
    '/usuarios': { id: '/usuarios'; path: '/usuarios'; fullPath: '/usuarios'; preLoaderRoute: typeof UsuariosRouteImport; parentRoute: typeof rootRouteImport }
    '/importacao-dados': { id: '/importacao-dados'; path: '/importacao-dados'; fullPath: '/importacao-dados'; preLoaderRoute: typeof ImportacaoDadosRouteImport; parentRoute: typeof rootRouteImport }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute,
  FaturamentoRoute,
  CarteiraPrevisaoRoute,
  PortfolioPacRoute,
  CoordenadoresRoute,
  ProjetosRoute,
  QualidadeDadosRoute,
  RelatoriosRoute,
  LoginRoute,
  AlterarSenhaRoute,
  UsuariosRoute,
  ImportacaoDadosRoute,
}

export const routeTree = rootRouteImport._addFileChildren(rootRouteChildren)._addFileTypes<FileRouteTypes>()

import type { getRouter } from './router.tsx'
import type { startInstance } from './start.ts'
declare module '@tanstack/react-start' {
  interface Register {
    ssr: true
    router: Awaited<ReturnType<typeof getRouter>>
    config: Awaited<ReturnType<typeof startInstance.getOptions>>
  }
}
