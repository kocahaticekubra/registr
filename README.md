# RegistrAI

RegistrAI is a bilingual legal engineering prototype based on a private law PhD thesis on cancellation of land registry entries in Türkiye. It screens fictional registry entries as of a selected date, surfaces the source documents behind each finding, and leaves any registry action to the authorised registrar.

## Run locally

Use Node.js 24 and pnpm 11.25.0. The application uses Next.js, React and TypeScript.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The app opens in English. Select **TR** in the header for Turkish.

```sh
pnpm test
pnpm typecheck
pnpm build
```

The production build writes a static site to `out/`. That site includes the registry rules, synthetic evidence and the recorded model results. It can be served locally or deployed to a static host such as Vercel.

## Walk through the demo

1. On **RA-01**, compare the transfer restriction with **RA-02**, where the deed expressly excludes inheritance. The official deed and civil register evidence are available in both cases.
2. Open **RA-04**. Ayşe’s death produces a cancellation alert scoped to Ayşe. Mehmet gets a separate review alert to inspect the official deed.
3. Compare **RA-10** and **RA-11**. The first has a complete filing log confirming that the required filing is absent. The second has evidence that the filing log was unavailable.
4. Set the review date to **14 June 2026**, then run the review. Ayşe’s recorded death occurs the next day, so the death-triggered findings disappear for that date.
5. Open **Evaluation** to inspect expected and actual outcomes, including the name associated with each individual alert. The model evaluation reports a document classification score and an exact source-quotation score.

## Legal scope

- **Expiry of term.** The cases use fixed expiry dates supported by the official deed and include a conflict with a private agreement. The recorded final day is inclusive in this simulation. [Land Registry Regulation art. 69(3)](https://www.tkgm.gov.tr/sites/default/files/2020-12/tapu_sicil_tuzugu.pdf#page=17)
- **Death and succession.** The selected fixtures cover usufruct and a right of superficies. The joint usufruct result reflects the project author’s decision that the cancellation alert for the deceased holder and deed review for the surviving holder have distinct scopes. The three superficies readings follow the decisions in the supplied thesis notes. [Turkish Civil Code arts. 796–797 and 826(2)](https://mevzuat.adalet.gov.tr/mevzuat/103249)
- **Acquisition of sole ownership.** The requirement that the beneficiary become sole owner of the entire property is the thesis’s interpretation of when an annotation loses its legal effect. [Land Registry Regulation art. 69(4)](https://www.tkgm.gov.tr/sites/default/files/2020-12/tapu_sicil_tuzugu.pdf#page=17)
- **Special statutory rule.** The first release represents ex officio scenarios through the six-month filing window for an expropriation annotation. The fixtures distinguish verified absence, inaccessible history and a timely qualifying filing. [Expropriation Law no. 2942, art. 7(3)](https://mevzuat.adalet.gov.tr/mevzuat/102999?query=Madde+12)

The four checks and the fixture reference answers live in `lib/registry.ts` and `lib/cases.ts`. Reference dates and scenarios are fixed so results are reproducible. The workbench models a set of case variants, including parallel versions of the same fictional entry.

## Model evaluation

The model classifies document wording and supplies an exact Turkish quote. It receives only the synthetic source text and the extraction instructions. The rules engine computes alerts independently from the verified facts in the fixtures. The scores are descriptive of this small reference set.

The checked-in recording came from Qwen3-4B-Instruct-2507 Q4_K_M via llama.cpp. It classified four of four documents correctly and reproduced three of four reference excerpts exactly. The court document output changed the capitalisation of the first word, so the interface flags the quote as unverified. [Qwen model card](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507) · [GGUF used for this run](https://huggingface.co/fzhnk/qwen3-4b-instruct-2507-gguf) · [llama.cpp](https://github.com/ggml-org/llama.cpp)

```sh
llama-server --model /path/to/qwen3-4b-instruct-2507-q4_K_M.gguf --alias qwen3-4b-instruct-2507-q4 \
  --host 127.0.0.1 --port 18854 --ctx-size 2048 --parallel 1 --reasoning off
# In a second terminal once the server reports ready
pnpm evaluate:ai
```

Set `REGISTRAI_AI_BASE_URL`, `REGISTRAI_AI_MODEL` and optionally `REGISTRAI_AI_API_KEY` for a compatible endpoint. The script replaces `data/document-review.json` after all four outputs validate against the response schema. The static UI verifies quotations against the original text and reports mismatches in the evaluation.
