import os
from typing import List, Dict, Optional
from github import Github, GithubException
from app.core.config import settings


class GitHubService:
    def __init__(self):
        """Initialize GitHub service with optional authentication"""
        # GitHub API can work without authentication but has lower rate limits
        github_token = os.getenv("GITHUB_TOKEN", "")
        if github_token and github_token.strip():
            self.github = Github(github_token.strip())
        else:
            # Use unauthenticated access (lower rate limits)
            self.github = Github()
    
    def get_user_repositories(self, username: str, max_repos: int = 10) -> List[Dict]:
        """
        Get user's public repositories
        
        Args:
            username: GitHub username
            max_repos: Maximum number of repositories to fetch
            
        Returns:
            List of repository information dictionaries
        """
        try:
            user = self.github.get_user(username)
            repos = []
            
            # Get repositories sorted by last updated
            for repo in user.get_repos(sort='updated', direction='desc')[:max_repos]:
                repos.append({
                    'name': repo.name,
                    'full_name': repo.full_name,
                    'description': repo.description or 'No description',
                    'language': repo.language or 'Unknown',
                    'stars': repo.stargazers_count,
                    'forks': repo.forks_count,
                    'url': repo.html_url,
                    'updated_at': repo.updated_at.isoformat() if repo.updated_at else None
                })
            
            return repos
            
        except GithubException as e:
            if e.status == 404:
                raise ValueError(f"GitHub user '{username}' not found")
            else:
                raise Exception(f"GitHub API error: {e.data.get('message', str(e))}")
        except Exception as e:
            raise Exception(f"Error fetching GitHub repositories: {str(e)}")
    
    def get_repository_details(self, username: str, repo_name: str) -> Dict:
        """
        Get detailed information about a specific repository
        
        Args:
            username: GitHub username
            repo_name: Repository name
            
        Returns:
            Dictionary with repository details
        """
        try:
            repo = self.github.get_repo(f"{username}/{repo_name}")
            
            # Get README content if available
            readme_content = ""
            try:
                readme = repo.get_readme()
                readme_content = readme.decoded_content.decode('utf-8')[:2000]  # Limit to 2000 chars
            except:
                pass
            
            # Get languages used
            languages = list(repo.get_languages().keys())
            
            # Get topics/tags
            topics = repo.get_topics()
            
            return {
                'name': repo.name,
                'full_name': repo.full_name,
                'description': repo.description or 'No description',
                'readme': readme_content,
                'languages': languages,
                'topics': topics,
                'stars': repo.stargazers_count,
                'forks': repo.forks_count,
                'open_issues': repo.open_issues_count,
                'created_at': repo.created_at.isoformat() if repo.created_at else None,
                'updated_at': repo.updated_at.isoformat() if repo.updated_at else None,
                'url': repo.html_url,
                'default_branch': repo.default_branch
            }
            
        except GithubException as e:
            if e.status == 404:
                raise ValueError(f"Repository '{username}/{repo_name}' not found")
            else:
                raise Exception(f"GitHub API error: {e.data.get('message', str(e))}")
        except Exception as e:
            raise Exception(f"Error fetching repository details: {str(e)}")
    
    def validate_username(self, username: str) -> bool:
        """
        Validate if a GitHub username exists
        
        Args:
            username: GitHub username to validate
            
        Returns:
            True if username exists, False otherwise
        """
        try:
            self.github.get_user(username)
            return True
        except GithubException as e:
            if e.status == 404:
                return False
            raise
        except Exception:
            return False
