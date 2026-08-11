export interface SubCategoryModel {
  id: string;
  name: string;
  imageUrl: string;
}

export interface CategoryModel {
  id: string;
  name: string;
  imageUrl: string;
  subCategories: SubCategoryModel[];
}
