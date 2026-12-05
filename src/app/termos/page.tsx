import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/LegalDocument";

export const metadata: Metadata = {
  title: "Termos de Uso | Nutrição diária",
  description: "Condições de uso do aplicativo Nutrição diária.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Termos de Uso"
      description="Última atualização: 5 de dezembro de 2026"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          1. Sobre o serviço
        </h2>
        <p>
          O Nutrição diária permite registrar refeições, acompanhar estimativas
          de calorias e macronutrientes e calcular indicadores com base nas
          informações fornecidas pelo usuário. Ao acessar ou criar uma conta,
          você concorda com estes Termos e com a{" "}
          <Link
            href="/privacidade"
            className="font-bold text-[#35634f] underline"
          >
            Política de Privacidade
          </Link>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          2. Conta e uso adequado
        </h2>
        <p>
          Forneça informações corretas e mantenha suas credenciais em
          segurança. Você é responsável pelas atividades realizadas em sua
          conta e deve avisar o responsável pelo serviço se suspeitar de acesso
          não autorizado.
        </p>
        <p>
          Não use o aplicativo para atividades ilegais, para tentar acessar
          dados de outras pessoas ou para interferir no funcionamento ou na
          segurança do serviço. O uso por visitantes pode estar sujeito a
          limites de análise.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          3. Estimativas e saúde
        </h2>
        <p>
          As análises de refeições usam inteligência artificial e podem conter
          erros ou omissões. Calorias, macronutrientes, metabolismo e metas são
          estimativas baseadas nas informações fornecidas e não substituem
          avaliação, diagnóstico ou orientação de profissionais de saúde.
        </p>
        <p>
          A meta de água apresentada é uma estimativa geral calculada pelo peso
          informado multiplicado por 35 ml. Necessidades variam conforme a
          pessoa, clima, atividade e condições de saúde. Não use esse cálculo
          como prescrição; em caso de dúvida, procure um profissional de saúde.
        </p>
        <p>
          Não use o aplicativo como única base para decisões sobre tratamento,
          alimentação clínica, hidratação ou saúde. Confira os resultados e
          procure orientação profissional quando necessário.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          4. Serviços de terceiros
        </h2>
        <p>
          A análise automática de refeições utiliza a API Google Gemini. A
          disponibilidade e o tratamento de dados por esse serviço também
          estão sujeitos às condições do Google, conforme detalhado na Política
          de Privacidade. Não inclua nas descrições informações pessoais
          desnecessárias.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          5. Disponibilidade e alterações
        </h2>
        <p>
          Buscamos manter o aplicativo disponível, mas não garantimos operação
          ininterrupta ou livre de erros. Podemos corrigir, alterar ou
          descontinuar funcionalidades, respeitando os direitos assegurados
          pela legislação aplicável.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          6. Responsabilidades e propriedade intelectual
        </h2>
        <p>
          Você continua responsável pelas informações que fornece e pela forma
          como utiliza as estimativas. O aplicativo e seus elementos são
          protegidos pela legislação aplicável; não copie, distribua ou explore
          comercialmente partes do serviço sem autorização, salvo quando a lei
          permitir.
        </p>
        <p>
          Nada nestes Termos exclui direitos ou responsabilidades que não
          possam ser limitados pela legislação de proteção ao consumidor ou
          outras normas aplicáveis.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-black text-[#1a241f]">
          7. Encerramento e contato
        </h2>
        <p>
          Se quiser encerrar o uso ou solicitar ajuda relacionada à conta,
          entre em contato com <strong>dfreitas.developer@gmail.com</strong>. O
          responsável pelo serviço é{" "}
          <strong>Ajudar</strong>.
        </p>
        <p>
          Estes Termos são regidos pelas leis brasileiras, sem afastar os
          direitos assegurados ao consumidor pela legislação aplicável.
        </p>
      </section>
    </LegalDocument>
  );
}
