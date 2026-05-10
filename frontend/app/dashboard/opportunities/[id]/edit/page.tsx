import OpportunityForm from "@/components/opportunities/OpportunityForm";

export default async function EditOpportunityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <OpportunityForm
      mode="edit"
      opportunityId={id}
    />
  );
}