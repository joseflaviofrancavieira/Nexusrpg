import {Component,type ReactNode} from 'react';
export class Safe extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() { return this.state.failed ? <main className="work"><h1>Algo falhou nesta tela</h1><p>Seus dados continuam salvos.</p><button className="cta" onClick={() => { location.hash='dados'; location.reload(); }}>Ir para o backup</button></main> : this.props.children; }
}
