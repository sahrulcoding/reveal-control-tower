"use client";
import { DemoPage } from "./demo-page";
import { IntakeModule } from "./intake-module";
import { QualityModule } from "./quality-module";
import { ValidationModule } from "./validation-module";
import { ReconciliationModule } from "./reconciliation-module";
import { ClaimsModule } from "./claims-module";
import { AuditModule } from "./audit-module";
const modules = {
  intake: {
    title: "Data Intake",
    description: "A transparent source manifest for one synthetic account.",
    View: IntakeModule,
  },
  quality: {
    title: "Data Quality",
    description: "Completeness, mapping and explainable rule outcomes.",
    View: QualityModule,
  },
  validation: {
    title: "Validation",
    description:
      "Deterministic controls with inspectable evidence and a controlled correction flow.",
    View: ValidationModule,
  },
  reconciliation: {
    title: "Reconciliation",
    description:
      "From source statement to controlled release and bank allocation.",
    View: ReconciliationModule,
  },
  claims: {
    title: "Claims Review",
    description:
      "Human review of an attention flag, with evidence limitations made explicit.",
    View: ClaimsModule,
  },
  audit: {
    title: "Audit Trail",
    description: "A traceable record of changes within this demo session.",
    View: AuditModule,
  },
};
export function ModuleWorkspace({ module }: { module: keyof typeof modules }) {
  const { title, description, View } = modules[module];
  return (
    <DemoPage title={title} description={description}>
      {(snapshot) => <View snapshot={snapshot} />}
    </DemoPage>
  );
}
