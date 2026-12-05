import type { Metadata } from "next";
import { LegalDocument } from "@/components/LegalDocument";

export const metadata: Metadata = {
  title: "Política de Privacidade | Nutrição diária",
  description:
    "Saiba quais dados o Nutrição diária utiliza e como são tratados.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Política de Privacidade"
      description="Última atualização: 5 de dezembro de 2026"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          1. Quem é responsável pelos dados
        </h2>
        <p>
          O controlador dos dados tratados pelo Nutrição diária é{" "}
          <strong>Ajudar</strong>, com contato pelo e-mail{" "}
          <strong>dfreitas.developer@gmail.com</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          2. Dados que podemos tratar
        </h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Cadastro e conta: nome, e-mail, data de nascimento e informações
            técnicas necessárias para autenticação e manutenção da sessão.
          </li>
          <li>
            Perfil nutricional, quando informado: sexo, idade, peso, altura,
            nível de atividade física e objetivo nutricional.
          </li>
          <li>
            Refeições: descrição digitada, alimentos identificados, horário,
            categoria, calorias e estimativas de macronutrientes.
          </li>
          <li>
            Uso como visitante: um identificador técnico em cookie e a
            contagem de análises realizadas para aplicar o limite de uso.
          </li>
          <li>
            Armazenamento local no navegador: o aplicativo pode guardar dados
            do perfil e das refeições no armazenamento local do dispositivo.
          </li>
        </ul>
        <p>
          Informações sobre peso, alimentação e perfil podem revelar aspectos
          relacionados à saúde. Evite inserir nas descrições dados pessoais
          que não sejam necessários para analisar a refeição.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          3. Para que usamos os dados
        </h2>
        <p>
          Usamos os dados para criar e proteger sua conta, carregar seu perfil e
          histórico, calcular indicadores nutricionais, analisar descrições de
          refeições, limitar o uso de análises por visitantes e manter o
          funcionamento e a segurança do serviço.
        </p>
        <p>
          As estimativas exibidas são geradas para apoiar o uso do aplicativo;
          não são diagnóstico, prescrição ou orientação médica.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          4. Compartilhamento e serviços externos
        </h2>
        <p>
          Quando você solicita a análise de uma refeição, o texto informado é
          enviado à API Google Gemini, operada pelo Google, para gerar uma
          estimativa de alimentos, calorias e macronutrientes. O aplicativo
          envia esse texto para esse fim; consulte também os termos e a
          política de privacidade do Google. O processamento pode ocorrer fora
          do Brasil.
        </p>
        <p>
          Os dados de conta e do aplicativo são armazenados no banco de dados
          configurado pelo operador do serviço. Podemos utilizar prestadores de
          infraestrutura necessários para hospedar e operar o aplicativo. Não
          vendemos dados pessoais.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          5. Cookies, armazenamento e retenção
        </h2>
        <p>
          O identificador de visitante é guardado em cookie técnico, com
          validade de sete dias, usado para controlar o limite de análises de
          visitantes. O navegador também pode guardar perfil e refeições no
          armazenamento local do dispositivo. Limpar os dados do navegador
          remove essa cópia local, mas não necessariamente os dados salvos no
          servidor.
        </p>
        <p>
          Os dados associados à conta permanecem armazenados enquanto forem
          necessários para operar o serviço. O aplicativo não define atualmente
          um prazo automático de exclusão para os registros de uso de
          visitantes; o responsável deve definir e aplicar esse prazo.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          6. Seus direitos e contato
        </h2>
        <p>
          Conforme a legislação aplicável, você pode solicitar confirmação e
          acesso aos dados, correção, informações sobre o tratamento,
          portabilidade quando aplicável, anonimização ou eliminação nos casos
          previstos em lei, além de exercer os demais direitos previstos na
          LGPD. Para fazer uma solicitação ou tirar dúvidas, contate{" "}
          <strong>dfreitas.developer@gmail.com</strong>. O responsável poderá
          solicitar informações para confirmar sua identidade.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          7. Segurança e alterações
        </h2>
        <p>
          Adotamos medidas técnicas e organizacionais compatíveis com a operação
          do serviço, mas nenhum sistema pode garantir segurança absoluta.
          Podemos atualizar esta política para refletir mudanças no aplicativo
          ou nas exigências legais; a data no início da página indicará a
          versão mais recente.
        </p>
      </section>
    </LegalDocument>
  );
}
