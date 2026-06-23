import { Trash2 } from "lucide-react";
import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";
import useAsyncAction from "../hooks/useAsyncActions";
import useReviewsAdmin from "../hooks/useReviewsAdmin";
import { getId, getTitle } from "../utils/normalize";

function Reviews({ reviews = [], refresh }) {
  const action = useAsyncAction();
  const reviewsAdmin = useReviewsAdmin({ refresh });

  const remove = async (review) => {
    if (!confirm("Delete this review?")) return;
    await action.run(
      () => reviewsAdmin.deleteReview(getId(review)),
      "Review deleted",
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reviews"
        subtitle="Moderate customer product reviews."
      />
      <Panel>
        <DataTable
          columns={[
            {
              key: "product",
              label: "Product",
              render: (r) => getTitle(r.product),
            },
            {
              key: "user",
              label: "Customer",
              render: (r) => r.user?.name || r.name || "Customer",
            },
            {
              key: "rating",
              label: "Rating",
              render: (r) => `${r.rating || 0}/5`,
            },
            {
              key: "comment",
              label: "Review",
              render: (r) => r.comment || r.review || "-",
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <button onClick={() => remove(r)} className="text-red-600">
                  <Trash2 size={17} />
                </button>
              ),
            },
          ]}
          rows={reviews}
          emptyTitle="No reviews found"
        />
      </Panel>
    </div>
  );
}

export default Reviews;
