
import { useEffect, useState } from "react";
import {
  Star,
  Search,
  Trash2,
  MessageSquare,
  Users,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";

import API from "../../api/axios";
import { showError, showSuccess, showConfirm } from "../../utils/notify";

function ReviewManagement() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");

  async function fetchReviews() {
    try {
      setLoading(true);
      const response = await API.get("reviews/");
      setReviews(response.data);
    } catch (error) {
      console.error("Error loading reviews:", error);
      showError("Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReviews();
  }, []);

  async function handleDelete(reviewId) {
    const confirmed = await showConfirm(
      "Delete Review?",
      "This review and its uploaded photos will be permanently deleted.",
      "Yes, Delete"
    );

    if (!confirmed) return;

    try {
      await API.delete(`reviews/${reviewId}/`);

      setReviews((prev) =>
        prev.filter((review) => review.id !== reviewId)
      );

      showSuccess("Review deleted successfully.");
    } catch (error) {
      console.error("Error deleting review:", error);
      showError(
        error.response?.status === 403
          ? "You don't have permission to delete this review."
          : "Unable to delete review."
      );
    }
  }

  const filteredReviews = reviews.filter((review) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (review.username || "").toLowerCase().includes(searchText) ||
      (review.product_name || "").toLowerCase().includes(searchText) ||
      (review.comment || "").toLowerCase().includes(searchText);

    const matchesRating =
      ratingFilter === "All" ||
      String(review.rating) === ratingFilter;

    return matchesSearch && matchesRating;
  });

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const totalPhotos = reviews.reduce(
    (total, review) => total + (review.photos?.length || 0),
    0
  );

  function formatDate(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef] px-4 py-6 sm:px-6 sm:py-9 lg:px-10 xl:px-12">
      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mb-7 sm:mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 sm:mb-3 text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px] text-[#b66a4b]">
              Customer Feedback
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-[#20201f] sm:text-3xl lg:text-4xl">
              Review Management<span className="text-[#b66a4b]">.</span>
            </h1>

            <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-[#77736d]">
              View and manage customer ratings, feedback and photos.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-full bg-[#20201f] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#b66a4b] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Reviews
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 sm:mb-9 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#77736d]">
                Total Reviews
              </p>
              <MessageSquare className="text-[#b66a4b]" size={21} />
            </div>
            <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#20201f]">
              {reviews.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#77736d]">
                Average Rating
              </p>
              <Star className="fill-[#d9a441] text-[#d9a441]" size={21} />
            </div>
            <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#20201f]">
              {averageRating} / 5
            </h2>
          </div>

          <div className="rounded-2xl border border-[#e7e0d6] bg-white p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#77736d]">
                Customer Photos
              </p>
              <ImageIcon className="text-[#b66a4b]" size={21} />
            </div>
            <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#20201f]">
              {totalPhotos}
            </h2>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-5 sm:mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 min-w-0">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#aaa39b]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, product or review..."
              className="w-full rounded-xl border border-[#e7e0d6] bg-white py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[#b66a4b]"
            />
          </div>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full sm:w-auto rounded-xl border border-[#e7e0d6] bg-white px-4 sm:px-5 py-3.5 text-sm text-[#353330] outline-none focus:border-[#b66a4b]"
          >
            <option value="All">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {/* Reviews Container */}
        <div className="overflow-hidden rounded-2xl border border-[#e7e0d6] bg-white">

          <div className="flex flex-col gap-1 border-b border-[#eee9e1] px-4 sm:px-6 py-4 sm:py-5">
            <h2 className="text-base sm:text-lg font-semibold text-[#20201f]">
              Customer Reviews
            </h2>
            <p className="text-xs text-[#999188]">
              {filteredReviews.length} reviews found
            </p>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-16 sm:py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#e7e0d6] border-t-[#b66a4b]" />
              <p className="mt-4 text-sm text-[#77736d]">
                Loading reviews...
              </p>
            </div>
          ) : filteredReviews.length === 0 ? (
            /* Empty State */
            <div className="px-5 py-16 sm:py-20 text-center">
              <MessageSquare
                size={35}
                className="mx-auto text-[#c7bdb0]"
              />
              <h3 className="mt-4 text-base sm:text-lg font-semibold text-[#20201f]">
                No reviews found
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#77736d]">
                {search || ratingFilter !== "All"
                  ? "Try changing your search or rating filter."
                  : "Customer reviews will appear here."}
              </p>

              {(search || ratingFilter !== "All") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setRatingFilter("All");
                  }}
                  className="mt-4 text-sm font-medium text-[#b66a4b] hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#eee9e1]">
              {filteredReviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 sm:p-5 lg:p-6 transition hover:bg-[#fdfcf9]"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:gap-6">

                    {/* Review Information */}
                    <div className="min-w-0 flex-1">

                      {/* Customer */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3e9df] text-[#b66a4b]">
                          <Users size={19} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm sm:text-base text-[#20201f] truncate">
                            {review.username || "Customer"}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#999188] mt-0.5">
                            {formatDate(review.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Product */}
                      <p className="mt-4 sm:mt-5 text-sm font-semibold text-[#b66a4b] break-words">
                        Product: {review.product_name || "Product"}
                      </p>

                      {/* Rating */}
                      <div className="mt-3 flex flex-wrap items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={16}
                            className={
                              star <= Number(review.rating)
                                ? "fill-[#d9a441] text-[#d9a441]"
                                : "text-[#ded7cd]"
                            }
                          />
                        ))}
                        <span className="ml-2 text-xs font-semibold text-[#77736d]">
                          {review.rating}/5
                        </span>
                      </div>

                      {/* Comment */}
                      <p className="mt-3 sm:mt-4 whitespace-pre-wrap break-words text-xs sm:text-sm leading-6 sm:leading-7 text-[#55514c]">
                        {review.comment}
                      </p>

                      {/* Customer Photos */}
                      {review.photos?.length > 0 && (
                        <div className="mt-4 sm:mt-5">
                          <p className="mb-3 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#999188]">
                            Customer Photos
                          </p>

                          <div className="flex flex-wrap gap-2 sm:gap-3">
                            {review.photos.map((photo) => (
                              <a
                                key={photo.id}
                                href={photo.image}
                                target="_blank"
                                rel="noreferrer"
                                className="block"
                              >
                                <img
                                  src={photo.image}
                                  alt="Customer review"
                                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl border border-[#e7e0d6] object-cover transition hover:opacity-80"
                                />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Delete Action */}
                    <div className="flex items-center lg:items-start lg:justify-end">
                      <button
                        onClick={() => handleDelete(review.id)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-full border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                        Delete Review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 sm:mt-8 flex items-center gap-2 text-[11px] sm:text-xs text-[#999188]">
          <MessageSquare size={14} />
          ShopEase Review Administration
        </div>
      </div>
    </div>
  );
}

export default ReviewManagement;
