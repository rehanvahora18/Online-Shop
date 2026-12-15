
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
  PackageCheck,
  ArrowUpRight,
  ShoppingBag,
  Heart,
  Star,
  Camera,
  MessageSquare,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductContext";
import { useWishlist } from "../context/WishlistContext";
import API from "../api/axios";
import {
  showSuccess,
  showError,
  showConfirm,
} from "../utils/notify";

function ProductDetails() {
  const { id } = useParams();
  const { products, loading, error, retryProducts } = useProducts();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const product = products.find((item) => String(item.id) === id);
  const liked = product ? isWishlisted(product.id) : false;

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    setSelectedImage("");
    setQuantity(1);
  }, [id]);

  // REVIEW STATES
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // EDIT REVIEW STATES
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [editPhotos, setEditPhotos] = useState([]);
  const [updatingReview, setUpdatingReview] = useState(false);

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  // FETCH PRODUCT REVIEWS
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      const response = await API.get(`reviews/?product=${id}`);

      setReviews(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      showError("Unable to load reviews.");
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // SUBMIT NEW REVIEW
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      showError("Please login to submit a review.");
      return;
    }

    if (!comment.trim()) {
      showError("Please write your review.");
      return;
    }

    if (photos.length > 5) {
      showError("You can upload maximum 5 photos.");
      return;
    }

    const formData = new FormData();
    formData.append("product_id", product.id);
    formData.append("rating", rating);
    formData.append("comment", comment.trim());

    photos.forEach((photo) => {
      formData.append("uploaded_images", photo);
    });

    try {
      setSubmitting(true);

      await API.post("reviews/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showSuccess("Your review has been submitted!");
      setRating(5);
      setComment("");
      setPhotos([]);

      const fileInput = document.getElementById("review-photos");
      if (fileInput) fileInput.value = "";

      await fetchReviews();
    } catch (err) {
      const data = err.response?.data;
      let message = "Unable to submit review.";

      if (typeof data === "string") {
        message = data;
      } else if (data) {
        const firstError = Object.values(data)[0];

        if (Array.isArray(firstError)) {
          message = firstError[0];
        } else if (typeof firstError === "string") {
          message = firstError;
        }
      }

      showError(message);
    } finally {
      setSubmitting(false);
    }
  };

  // NEW REVIEW PHOTO SELECTION
  const handlePhotoChange = (e) => {
    const selectedPhotos = Array.from(e.target.files || []);

    if (selectedPhotos.length > 5) {
      showError("You can select maximum 5 photos.");
      e.target.value = "";
      setPhotos([]);
      return;
    }

    const validPhotos = selectedPhotos.filter((photo) =>
      photo.type.startsWith("image/")
    );

    if (validPhotos.length !== selectedPhotos.length) {
      showError("Please select only image files.");
      e.target.value = "";
      setPhotos([]);
      return;
    }

    setPhotos(validPhotos);
  };

  // START EDITING REVIEW
  const handleEditClick = (review) => {
    setEditingReviewId(review.id);
    setEditRating(Number(review.rating));
    setEditComment(review.comment);
    setEditPhotos([]);
  };

  // CANCEL EDITING
  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
    setEditPhotos([]);
  };

  // SELECT ADDITIONAL PHOTOS WHILE EDITING
  const handleEditPhotoChange = (e, existingPhotoCount) => {
    const selectedPhotos = Array.from(e.target.files || []);

    if (existingPhotoCount + selectedPhotos.length > 5) {
      showError(
        `You can have maximum 5 photos in total. You already have ${existingPhotoCount}.`
      );
      e.target.value = "";
      setEditPhotos([]);
      return;
    }

    const validPhotos = selectedPhotos.filter((photo) =>
      photo.type.startsWith("image/")
    );

    if (validPhotos.length !== selectedPhotos.length) {
      showError("Please select only image files.");
      e.target.value = "";
      setEditPhotos([]);
      return;
    }

    setEditPhotos(validPhotos);
  };

  // UPDATE REVIEW
  const handleReviewUpdate = async (e, review) => {
    e.preventDefault();

    if (!editComment.trim()) {
      showError("Please write your review.");
      return;
    }

    if (review.photos.length + editPhotos.length > 5) {
      showError("Maximum 5 photos are allowed in total.");
      return;
    }

    const formData = new FormData();
    formData.append("rating", editRating);
    formData.append("comment", editComment.trim());

    editPhotos.forEach((photo) => {
      formData.append("uploaded_images", photo);
    });

    try {
      setUpdatingReview(true);

      await API.patch(`reviews/${review.id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showSuccess("Review updated successfully!");
      handleCancelEdit();
      await fetchReviews();
    } catch (err) {
      const data = err.response?.data;
      let message = "Unable to update review.";

      if (typeof data === "string") {
        message = data;
      } else if (data) {
        const firstError = Object.values(data)[0];

        if (Array.isArray(firstError)) {
          message = firstError[0];
        } else if (typeof firstError === "string") {
          message = firstError;
        }
      }

      showError(message);
    } finally {
      setUpdatingReview(false);
    }
  };

  // DELETE REVIEW
  const handleDeleteReview = async (review) => {
    const confirmed = await showConfirm(
      "Delete Review?",
      "Are you sure you want to delete this review? Its uploaded photos will also be removed.",
      "Yes, Delete"
    );

    if (!confirmed) return;

    try {
      await API.delete(`reviews/${review.id}/`);
      showSuccess("Review deleted successfully!");

      if (editingReviewId === review.id) {
        handleCancelEdit();
      }

      await fetchReviews();
    } catch (err) {
      showError("Unable to delete review.");
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      : 0;

  if (loading) {
    return (
      <div className="min-h-[65vh] bg-[#F7F4EF] flex justify-center items-center px-4">
        <div className="flex items-center gap-4">
          <div className="h-9 w-9 border-[3px] border-[#E8D9CE] border-t-[#B66A4B] rounded-full animate-spin" />
          <span className="text-sm text-[#77736D]">
            Loading product...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[65vh] bg-[#F7F4EF] flex flex-col justify-center items-center px-5 text-center">
        <ShoppingBag size={35} className="text-[#B66A4B]" />
        <p className="text-red-600 mt-5 text-sm">{error}</p>
        <button
          onClick={retryProducts}
          className="mt-5 bg-[#20201F] text-white px-7 py-3 rounded-full text-sm hover:bg-[#B66A4B] transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#F7F4EF] flex flex-col justify-center items-center px-5 text-center">
        <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-[#B66A4B]">
          <ShoppingBag size={32} strokeWidth={1.4} />
        </div>

        <p className="text-[10px] uppercase tracking-[3px] text-[#B66A4B] font-semibold mt-7">
          ShopEase collection
        </p>

        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight mt-3">
          Product not found.
        </h1>

        <p className="text-sm text-[#918A80] mt-3">
          This product may have been removed or is unavailable.
        </p>

        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-3 bg-[#20201F] text-white px-7 py-4 rounded-full text-sm font-semibold hover:bg-[#B66A4B] transition"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>
      </div>
    );
  }

  const stock = Math.max(0, Number(product.stock) || 0);
  const isOutOfStock = stock <= 0;
  const subtotal = Number(product.price) * quantity;

  // PRODUCT IMAGE GALLERY DATA
  const mainProductImage = product.uploaded_image || product.image;

  const productImages = [
    ...(mainProductImage
      ? [{ image: mainProductImage, alt_text: product.name }]
      : []),

    ...(Array.isArray(product.additional_images)
      ? product.additional_images.map((item) => ({
          ...item,
          image: item.uploaded_image || item.image,
        }))
      : []),
  ].filter(
    (item, index, images) =>
      item.image &&
      images.findIndex((image) => image.image === item.image) === index
  );

  const activeImage = productImages.some(
    (item) => item.image === selectedImage
  )
    ? selectedImage
    : productImages[0]?.image || "";

  return (
    <main className="min-h-screen bg-[#F7F4EF] text-[#20201F] overflow-x-hidden">

      {/* BREADCRUMB */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 pt-5 sm:pt-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#77736D] hover:text-[#B66A4B] transition"
        >
          <ArrowLeft size={15} />
          Back to collection
        </Link>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-6 sm:py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-10 lg:gap-16 xl:gap-20 items-start">

          {/* PRODUCT IMAGE GALLERY */}
          <div className="relative min-w-0">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">

              {/* IMAGE THUMBNAILS */}
              {productImages.length > 1 && (
                <div className="order-2 sm:order-1 flex sm:flex-col gap-2 sm:gap-3 overflow-x-auto sm:overflow-y-auto sm:overflow-x-hidden pb-2 sm:pb-0 sm:max-h-[680px]">
                  {productImages.map((item, index) => (
                    <button
                      key={`${item.image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(item.image)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={activeImage === item.image}
                      className={`shrink-0 w-16 h-16 sm:w-[76px] sm:h-[76px] lg:w-[82px] lg:h-[82px] rounded-lg sm:rounded-xl overflow-hidden border-2 transition ${
                        activeImage === item.image
                          ? "border-[#B66A4B]"
                          : "border-transparent hover:border-[#C9B8A8]"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={
                          item.alt_text ||
                          `${product.name} view ${index + 1}`
                        }
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* MAIN PRODUCT IMAGE */}
              <div className="relative order-1 sm:order-2 flex-1 min-w-0">
                <div className="overflow-hidden rounded-xl sm:rounded-2xl bg-[#EEE9E1]">
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={product.name}
                      className="w-full h-[min(90vw,430px)] sm:h-[550px] lg:h-[680px] object-contain"
                    />
                  ) : (
                    <div className="w-full h-[min(90vw,430px)] sm:h-[550px] lg:h-[680px] flex flex-col items-center justify-center text-[#A09A91]">
                      <ShoppingBag size={55} strokeWidth={1} />
                      <p className="text-xs mt-4">
                        Product image unavailable
                      </p>
                    </div>
                  )}
                </div>

                {/* PRODUCT LABEL */}
                <div className="absolute top-3 left-3 sm:top-5 sm:left-5 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 sm:px-4 sm:py-2">
                  <span className="text-[8px] sm:text-[10px] uppercase tracking-[1px] sm:tracking-[1.5px] font-semibold text-[#77736D]">
                    ShopEase Selection
                  </span>
                </div>

                {/* WISHLIST HEART */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={
                    liked ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className="absolute top-3 right-3 sm:top-5 sm:right-5 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-[#B66A4B] hover:scale-110 transition"
                >
                  <Heart
                    size={20}
                    fill={liked ? "currentColor" : "none"}
                    strokeWidth={1.8}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="lg:sticky lg:top-28 py-1 sm:py-2 lg:py-8 min-w-0">

            <div className="flex items-center gap-3">
              <span className="w-7 h-px bg-[#B66A4B]" />
              <p className="text-[10px] uppercase tracking-[2px] sm:tracking-[3px] font-semibold text-[#B66A4B]">
                {product.category || "Our Collection"}
              </p>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.045em] sm:tracking-[-0.055em] leading-tight sm:leading-[1.05] mt-4 sm:mt-6 break-words">
              {product.name}
              <span className="text-[#B66A4B]">.</span>
            </h1>

            <div className="mt-5 sm:mt-8 flex flex-wrap items-end gap-2 sm:gap-3">
              <p className="text-2xl sm:text-4xl font-semibold tracking-tight">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>
              <span className="text-[11px] sm:text-xs text-[#918A80] mb-1 sm:mb-2">
                Inclusive of listed price
              </span>
            </div>

            <div className="w-full h-px bg-[#DDD5CA] mt-6 sm:mt-9" />

            <div className="mt-6 sm:mt-8">
              <p className="text-[10px] uppercase tracking-[2px] font-semibold text-[#918A80]">
                Product description
              </p>

              <p className="text-sm sm:text-base leading-7 sm:leading-8 text-[#77736D] mt-3 sm:mt-4">
                {product.description ||
                  "A quality product selected for your everyday lifestyle. Discover a thoughtful addition to your collection."}
              </p>
            </div>

            {/* STOCK STATUS */}
            <div className="mt-6 sm:mt-8 flex items-center gap-3">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isOutOfStock ? "bg-red-500" : "bg-green-600"
                }`}
              />
              <span
                className={`text-xs font-semibold ${
                  isOutOfStock ? "text-red-600" : "text-green-700"
                }`}
              >
                {isOutOfStock
                  ? "Currently out of stock"
                  : stock <= 5
                  ? `Only ${stock} left in stock`
                  : "In stock and ready to order"}
              </span>
            </div>

            {/* QUANTITY */}
            <div className="mt-7 sm:mt-9">
              <p className="text-[10px] uppercase tracking-[2px] font-semibold text-[#918A80] mb-3 sm:mb-4">
                Select quantity
              </p>

              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center bg-white border border-[#E5DED4] rounded-full p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F7F4EF] disabled:opacity-30 transition"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="w-10 sm:w-12 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>

                  <button
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    disabled={quantity >= stock || isOutOfStock}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F7F4EF] disabled:opacity-30 transition"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {!isOutOfStock && (
                  <p className="text-xs text-[#918A80]">
                    {stock} available
                  </p>
                )}
              </div>
            </div>

            {/* ADD TO CART */}
            <button
              onClick={() => addToCart(product, quantity)}
              disabled={isOutOfStock}
              className="group w-full mt-6 sm:mt-8 bg-[#20201F] text-white py-3.5 sm:py-4 px-5 sm:px-6 rounded-full flex justify-center items-center gap-3 text-sm font-semibold hover:bg-[#B66A4B] disabled:bg-[#A09A91] disabled:cursor-not-allowed transition-all duration-300"
            >
              <ShoppingCart size={19} />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              {!isOutOfStock && (
                <ArrowUpRight
                  size={18}
                  className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                />
              )}
            </button>

            {!isOutOfStock && (
              <p className="text-center text-xs text-[#918A80] mt-3 sm:mt-4">
                Subtotal: ₹{subtotal.toLocaleString("en-IN")}
              </p>
            )}

            {/* TRUST INFORMATION */}
            <div className="mt-8 sm:mt-10 border-t border-[#DDD5CA] pt-6 sm:pt-7 space-y-5 sm:space-y-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white flex items-center justify-center text-[#B66A4B]">
                  <Truck size={20} strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">
                    Reliable home delivery
                  </h3>
                  <p className="text-xs text-[#918A80] mt-1">
                    Convenient delivery to your doorstep
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white flex items-center justify-center text-[#B66A4B]">
                  <ShieldCheck size={20} strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">
                    Quality assured products
                  </h3>
                  <p className="text-xs text-[#918A80] mt-1">
                    Carefully selected for your everyday needs
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white flex items-center justify-center text-[#B66A4B]">
                  <PackageCheck size={20} strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">
                    Easy shopping experience
                  </h3>
                  <p className="text-xs text-[#918A80] mt-1">
                    Browse, add to cart and place your order
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="bg-white border-t border-[#E5DED4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-10 sm:py-16 lg:py-20">

          <div className="flex items-center gap-3">
            <span className="w-7 h-px bg-[#B66A4B]" />
            <p className="text-[10px] uppercase tracking-[2px] sm:tracking-[3px] font-semibold text-[#B66A4B]">
              Customer feedback
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mt-4 sm:mt-5">
            <div>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight">
                Reviews & Ratings
              </h2>
              <p className="text-sm text-[#918A80] mt-2 sm:mt-3">
                Honest experiences shared by our customers.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-[#F7F4EF] rounded-2xl px-5 sm:px-6 py-4 w-fit max-w-full">
              <div>
                <p className="text-3xl font-semibold">
                  {averageRating.toFixed(1)}
                </p>
                <div className="flex text-[#D49A36] mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={15}
                      fill={
                        star <= Math.round(averageRating)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="text-xs text-[#77736D]">
                <p className="font-semibold">{reviews.length} reviews</p>
                <p className="mt-1">Customer ratings</p>
              </div>
            </div>
          </div>

          {/* WRITE REVIEW */}
          <div className="mt-8 sm:mt-12 bg-[#F7F4EF] rounded-xl sm:rounded-2xl p-4 sm:p-9">
            <div className="flex items-center gap-3">
              <MessageSquare size={20} className="text-[#B66A4B]" />
              <h3 className="text-lg font-semibold">
                Write a Review
              </h3>
            </div>

            {!isLoggedIn ? (
              <p className="text-sm text-[#77736D] mt-5">
                Please{" "}
                <Link
                  to="/login"
                  className="text-[#B66A4B] font-semibold underline"
                >
                  login
                </Link>{" "}
                to write a review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-6">
                <label className="text-xs font-semibold text-[#77736D]">
                  Your Rating
                </label>

                <div className="flex gap-2 mt-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="text-[#D49A36] hover:scale-110 transition"
                    >
                      <Star
                        size={26}
                        fill={star <= rating ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>

                <label className="block text-xs font-semibold text-[#77736D] mt-6 sm:mt-7 mb-3">
                  Your Review
                </label>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows="4"
                  placeholder="Share your experience with this product..."
                  className="w-full min-w-0 bg-white border border-[#E5DED4] rounded-xl p-3 sm:p-4 text-sm outline-none focus:border-[#B66A4B] resize-y"
                  required
                />

                <label className="block text-xs font-semibold text-[#77736D] mt-6 sm:mt-7 mb-3">
                  Upload Product Photos (Maximum 5)
                </label>

                <label
                  htmlFor="review-photos"
                  className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 bg-white border border-dashed border-[#C9B8A8] rounded-xl p-5 sm:p-6 cursor-pointer hover:border-[#B66A4B] transition text-center"
                >
                  <Camera size={22} className="text-[#B66A4B] shrink-0" />
                  <span className="text-sm text-[#77736D]">
                    Choose product photos
                  </span>
                  <input
                    id="review-photos"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>

                {photos.length > 0 && (
                  <p className="text-xs text-[#77736D] mt-3">
                    {photos.length} photo(s) selected
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto mt-6 sm:mt-7 bg-[#20201F] text-white px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-[#B66A4B] disabled:opacity-50 transition"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}
          </div>

          {/* REVIEWS LIST */}
          <div className="mt-10 sm:mt-14">
            <h3 className="text-lg sm:text-xl font-semibold">
              Customer Experiences
            </h3>

            {reviewsLoading ? (
              <p className="text-sm text-[#918A80] mt-6">
                Loading reviews...
              </p>
            ) : reviews.length === 0 ? (
              <div className="text-center py-10 sm:py-14 mt-6 bg-[#F7F4EF] rounded-2xl px-4">
                <MessageSquare
                  size={30}
                  className="mx-auto text-[#B66A4B]"
                />
                <p className="font-semibold mt-4">
                  No reviews yet
                </p>
                <p className="text-sm text-[#918A80] mt-2">
                  Be the first customer to review this product.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-7">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="min-w-0 border border-[#E5DED4] rounded-xl sm:rounded-2xl p-4 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm break-words">
                          {review.username}
                        </p>
                        <p className="text-xs text-[#918A80] mt-1">
                          {new Date(review.created_at).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <div className="flex text-[#D49A36] shrink-0">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            fill={
                              star <= Number(review.rating)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    {/* EDIT AND DELETE BUTTONS */}
                    {review.is_owner && editingReviewId !== review.id && (
                      <div className="flex flex-wrap gap-4 mt-4">
                        <button
                          type="button"
                          onClick={() => handleEditClick(review)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-[#B66A4B] hover:text-[#20201F] transition"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(review)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-800 transition"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    )}

                    {/* EDIT REVIEW FORM */}
                    {editingReviewId === review.id ? (
                      <form
                        onSubmit={(e) => handleReviewUpdate(e, review)}
                        className="mt-5 border-t border-[#E5DED4] pt-5"
                      >
                        <label className="text-xs font-semibold text-[#77736D]">
                          Update Rating
                        </label>

                        <div className="flex gap-2 mt-3">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setEditRating(star)}
                              aria-label={`Rate ${star} stars`}
                              className="text-[#D49A36] hover:scale-110 transition"
                            >
                              <Star
                                size={24}
                                fill={
                                  star <= editRating
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            </button>
                          ))}
                        </div>

                        <label className="block text-xs font-semibold text-[#77736D] mt-5 mb-3">
                          Update Review
                        </label>

                        <textarea
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          rows="4"
                          required
                          className="w-full min-w-0 bg-[#F7F4EF] border border-[#E5DED4] rounded-xl p-3 sm:p-4 text-sm outline-none focus:border-[#B66A4B] resize-y"
                        />

                        <p className="text-xs font-semibold text-[#77736D] mt-5 mb-3">
                          Existing Photos ({review.photos.length}/5)
                        </p>

                        {review.photos.length > 0 && (
                          <div className="flex flex-wrap gap-2 sm:gap-3 mb-5">
                            {review.photos.map((photo) => (
                              <img
                                key={photo.id}
                                src={photo.image}
                                alt="Existing customer upload"
                                className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-lg border border-[#E5DED4]"
                              />
                            ))}
                          </div>
                        )}

                        <label
                          htmlFor={`edit-review-photos-${review.id}`}
                          className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 bg-[#F7F4EF] border border-dashed border-[#C9B8A8] rounded-xl p-4 sm:p-5 cursor-pointer hover:border-[#B66A4B] transition text-center"
                        >
                          <Camera size={20} className="text-[#B66A4B]" />
                          <span className="text-xs text-[#77736D]">
                            Add more photos
                          </span>
                          <input
                            id={`edit-review-photos-${review.id}`}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) =>
                              handleEditPhotoChange(
                                e,
                                review.photos.length
                              )
                            }
                            className="hidden"
                          />
                        </label>

                        {editPhotos.length > 0 && (
                          <p className="text-xs text-[#77736D] mt-3">
                            {editPhotos.length} additional photo(s) selected
                          </p>
                        )}

                        <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-6">
                          <button
                            type="submit"
                            disabled={updatingReview}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#20201F] text-white px-5 py-3 rounded-full text-xs font-semibold hover:bg-[#B66A4B] disabled:opacity-50 transition"
                          >
                            {updatingReview ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={updatingReview}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#DDD5CA] px-5 py-3 rounded-full text-xs font-semibold hover:bg-[#F7F4EF] transition"
                          >
                            <X size={14} />
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <p className="text-sm text-[#77736D] leading-7 mt-5 whitespace-pre-wrap break-words">
                          {review.comment}
                        </p>

                        {review.photos && review.photos.length > 0 && (
                          <div className="flex flex-wrap gap-2 sm:gap-3 mt-5">
                            {review.photos.map((photo) => (
                              <a
                                key={photo.id}
                                href={photo.image}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <img
                                  src={photo.image}
                                  alt="Customer product"
                                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-[#E5DED4] hover:opacity-80 transition"
                                />
                              </a>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BACK TO SHOP */}
      <section className="border-t border-[#E5DED4] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-7 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-sm text-[#77736D]">
            Looking for something else?
          </p>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#20201F] hover:text-[#B66A4B] transition"
          >
            Explore more products <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;
