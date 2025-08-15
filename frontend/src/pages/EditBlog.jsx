import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import Card from '../components/Card';
import Textarea from '../components/Textarea';
import Button from '../components/Button';

const EditBlog = () => {
  const { blogId } = useParams();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchBlog();
  }, [blogId]);

  const fetchBlog = async () => {
    try {
      const blog = await blogAPI.getBlog(blogId);
      setContent(blog.content);
    } catch (error) {
      setError('Failed to fetch blog');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Blog content is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await blogAPI.editBlog(blogId, content);
      
      if (response.message === 'Blog updated successfully') {
        navigate(`/blog/${blogId}`);
      } else {
        setError(response.message || 'Failed to update blog');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading blog...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <Card.Header>
          <h1 className="text-2xl font-bold text-gray-800">Edit Blog</h1>
        </Card.Header>
        <Card.Content>
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            
            <Textarea
              label="Blog Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog content here..."
              rows={15}
              required
            />
            
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/blog/${blogId}`)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Blog'}
              </Button>
            </div>
          </form>
        </Card.Content>
      </Card>
    </div>
  );
};

export default EditBlog;
