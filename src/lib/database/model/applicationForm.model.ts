import mongoose, { Schema, Document } from 'mongoose';

export interface IApplicationForm extends Document {
  schemeId: mongoose.Types.ObjectId;
  textFields: string[]; // e.g., ["Annual Income", "Family Size", "Occupation"]
  documentFields: string[]; // e.g., ["Aadhaar Scan", "Income Certificate (Drive Link)"]
}

const ApplicationFormSchema = new Schema({
  schemeId: { type: Schema.Types.ObjectId, ref: 'Scheme', required: true, unique: true },
  textFields: [{ type: String }],
  documentFields: [{ type: String }],
}, { timestamps: true });

const ApplicationForm = mongoose.models.ApplicationForm || mongoose.model<IApplicationForm>('ApplicationForm', ApplicationFormSchema);

export default ApplicationForm;