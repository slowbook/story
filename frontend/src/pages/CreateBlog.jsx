import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import Card from '../components/Card';
import Textarea from '../components/Textarea';
import Button from '../components/Button';

const CreateBlog = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Blog content is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await blogAPI.createBlog(content);
      
      if (response.blog) {
        navigate(`/blog/${response.blog._id}`);
      } else {
        setError(response.message || 'Failed to create blog');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <Card.Header>
          <h1 className="text-2xl font-bold text-gray-800">Create New Blog</h1>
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
                onClick={() => navigate('/dashboard')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Blog'}
              </Button>
            </div>
          </form>
        </Card.Content>
      </Card>
    </div>
  );
};

export default CreateBlog;
