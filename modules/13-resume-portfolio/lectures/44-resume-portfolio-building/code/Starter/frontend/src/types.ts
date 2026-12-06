export type Course = {
  _id: string;
  title: string;
  category: string;
  description: string;
  prerequisites: string;
  price: number; // paise
  modules: { title: string }[];
};

export type User = { id: string; name: string; email: string; role: 'customer' | 'admin' };
export type FullCourse = Omit<Course, 'modules'> & { modules: { title: string; content: string }[]; published: boolean };
export type CartItem = { courseId: string; title: string; price: number };
export type Order = { _id: string; userId: string | { name: string; email: string }; items: CartItem[]; totalAmount: number; status: 'pending' | 'paid'; createdAt: string; paymentId?: string };
