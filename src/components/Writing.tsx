import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import type { PortfolioData } from '../App';

interface WritingProps {
  data: PortfolioData;
}

export const Writing: React.FC<WritingProps> = ({ data }) => {
  const navigate = useNavigate();

  // Helper to extract first plain text snippet from rich HTML content for the excerpt
  const getExcerpt = (htmlContent: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    return plainText.slice(0, 150) + (plainText.length > 150 ? '...' : '');
  };

  return (
    <section id="writing" className="section container">
      <h2 className="section-title">
        <span className="section-num">05.</span> Writing & Blogs
      </h2>

      <div className="blog-list">
        {data.blogs.map((blog) => (
          <div
            key={blog.id}
            className="blog-card"
            onClick={() => navigate(`/blog/${blog.id}`)}
          >
            <div className="blog-meta">
              <BookOpen size={14} />
              <span>{blog.date}</span>
              <span className="blog-readtime">• {blog.readTime}</span>
            </div>
            <h3 className="blog-title">{blog.title}</h3>
            <p className="blog-excerpt">{getExcerpt(blog.content)}</p>
            <div className="blog-tags">
              {blog.tags.map((tag) => (
                <span key={tag} className="blog-tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
