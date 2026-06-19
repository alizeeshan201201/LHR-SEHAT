const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'disease_awareness',
        'prevention',
        'emergency',
        'nutrition',
        'mental_health',
        'donation',
        'general',
      ],
      default: 'disease_awareness',
    },
    disease: {
      type: String,
      trim: true,
      default: '',
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
    coverImage: { type: String, default: '' }, 
    tags: [{ type: String, trim: true }],

    symptoms: [{ type: String, trim: true }],
    precautions: [{ type: String, trim: true }],

    affectedAreas: [{ type: String, trim: true }], 

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: { type: String, default: 'LhrSehat Admin' },

    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },

    isPublished: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },

    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

blogSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug =
      this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now();
  }
  next();
});

blogSchema.index({ category: 1, isPublished: 1 });
blogSchema.index({ slug: 1 });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ title: 'text', content: 'text', disease: 'text' });

module.exports = mongoose.model('Blog', blogSchema);