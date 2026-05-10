import LeadForm from "@/components/leads/LeadForm";

export default async function EditLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <LeadForm
      mode="edit"
      leadId={id}
    />
  );
}